"""Bounded observed logical sizes; never opens ordinary-file contents."""
import os
import stat
import time

from native_paths import InvalidPath, directory_at, path_bytes

MAX_ENTRIES = 10000
MAX_DEPTH = 32
MAX_SECONDS = .5


class SizeLimit(RuntimeError):
    pass


class SizeBudget:
    """One cooperative budget shared by every row in a tree page."""
    def __init__(self, deadline=None, entries=MAX_ENTRIES, depth=MAX_DEPTH, clock=time.monotonic):
        self.clock = clock
        self.deadline = min(clock() + MAX_SECONDS, deadline if deadline is not None else float('inf'))
        self.remaining = entries
        self.depth = depth

    def check(self):
        if self.clock() >= self.deadline:
            raise SizeLimit('Observation time limit reached')
        if self.remaining <= 0:
            raise SizeLimit('Observation entry limit reached')

    def consume(self):
        self.check()
        self.remaining -= 1


def size_info(value=None, status='unavailable', reason='Size observation unavailable'):
    return dict(bytes=value, status=status, reason=reason[:160])


def identity(info):
    return info.st_dev, info.st_ino, stat.S_IFMT(info.st_mode)


def observation(info):
    return identity(info) + (info.st_size, info.st_mtime_ns, info.st_ctime_ns)


class NativeSizes:
    def __init__(self, root, budget=None):
        self.root = root
        self.budget = budget or SizeBudget()

    def _stat(self, parent, name):
        self.budget.consume()
        return os.stat(name, dir_fd=parent, follow_symlinks=False)

    def _verify(self, parent, name, before):
        self.budget.check()
        if observation(os.stat(name, dir_fd=parent, follow_symlinks=False)) != observation(before):
            raise OSError('Entry changed during observation')

    def _open(self, parent, name, before):
        self.budget.check()
        descriptor = os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
        try:
            if not stat.S_ISDIR(before.st_mode) or identity(os.fstat(descriptor)) != identity(before):
                raise OSError('Directory changed during observation')
            return descriptor
        except BaseException:
            os.close(descriptor)
            raise

    def observe(self, path):
        descriptors, bindings = [], []
        try:
            parts = path_bytes(path).split(b'/')
            anchor = 1 if parts[0] == b'homeassistant' else 2 if parts[0] == b'addon_configs' and len(parts) >= 2 else 0
            if not anchor:
                raise InvalidPath('Outside managed live roots')
            if len(parts) - anchor > self.budget.depth:
                return size_info(reason='Observation depth limit reached')
            self.budget.check()
            with directory_at(self.root) as root:
                parent = root
                device = None
                for index, name in enumerate(parts):
                    before = self._stat(parent, name)
                    last = index == len(parts) - 1
                    if last and stat.S_ISREG(before.st_mode):
                        if index < anchor:
                            return size_info(reason='Managed root must be a directory')
                        self._verify(parent, name, before)
                        for directory, component, observed in bindings:
                            self._verify(directory, component, observed)
                        return size_info(before.st_size, 'complete', '')
                    if not stat.S_ISDIR(before.st_mode):
                        return size_info(status='not_applicable', reason='Links and special files are not counted') if last else size_info(reason='Unsafe directory component')
                    if device is not None and before.st_dev != device:
                        return size_info(reason='Different filesystem is not traversed')
                    descriptor = self._open(parent, name, before)
                    descriptors.append(descriptor)
                    bindings.append((parent, name, before))
                    if index == anchor - 1:
                        device = before.st_dev
                    if last:
                        total, complete, known, reason = self._walk(descriptor, len(parts) - anchor, device)
                        try:
                            for directory, component, observed in bindings:
                                self._verify(directory, component, observed)
                        except (OSError, SizeLimit) as error:
                            complete, reason = False, str(error)
                        return size_info(total if known else None, 'complete' if complete else 'partial' if known else 'unavailable', reason)
                    parent = descriptor
        except InvalidPath:
            raise
        except (OSError, SizeLimit):
            return size_info(reason='Size metadata unavailable or observation budget exhausted')
        finally:
            for descriptor in reversed(descriptors):
                os.close(descriptor)

    def _walk(self, descriptor, depth, device):
        total, complete, known, reason = 0, True, False, ''
        before = os.fstat(descriptor)
        try:
            self.budget.check()
            with os.scandir(descriptor) as children:
                while True:
                    self.budget.check()
                    try:
                        entry = next(children)
                    except StopIteration:
                        known = True
                        break
                    try:
                        info = self._stat(descriptor, entry.name)
                        known = True
                        if stat.S_ISREG(info.st_mode):
                            self._verify(descriptor, entry.name, info)
                            total += info.st_size
                        elif stat.S_ISDIR(info.st_mode):
                            if depth >= self.budget.depth:
                                raise SizeLimit('Observation depth limit reached')
                            if info.st_dev != device:
                                raise OSError('Different filesystem is not traversed')
                            child = self._open(descriptor, entry.name, info)
                            try:
                                amount, done, observed, detail = self._walk(child, depth + 1, device)
                                total += amount
                                known = known or observed
                                if not done:
                                    complete, reason = False, detail
                                self._verify(descriptor, entry.name, info)
                            finally:
                                os.close(child)
                        # Links, sockets, FIFOs and devices contribute no bytes.
                    except OSError:
                        complete, reason = False, 'Entry unavailable or changed during observation'
        except SizeLimit as error:
            complete, reason = False, str(error)
        except OSError:
            complete, reason = False, 'Directory metadata unavailable'
        try:
            self.budget.check()
            if observation(os.fstat(descriptor)) != observation(before):
                complete, reason = False, 'Directory changed during observation'
        except (OSError, SizeLimit) as error:
            complete, reason = False, str(error)
        return total, complete, known, reason
