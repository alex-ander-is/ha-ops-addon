"""Native App entrypoint; command routing belongs to web.create_handler."""
from http.server import ThreadingHTTPServer as _ThreadingHTTPServer
from pathlib import Path
import sys

APP_DIR = Path(__file__).resolve().parent
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import app_context
import action_logging
import web
import native_transition
import direct_access

_CTX = app_context.create_default_context()
Handler = web.create_handler(_CTX)


class ThreadingHTTPServer(_ThreadingHTTPServer):
    """Stable listener factory with per-instance safe request diagnostics."""
    diagnostic_ctx=None

    def handle_error(self,*_):
        error=sys.exc_info()[1]
        if error is not None and not action_logging.consume_rethrown(error) and self.diagnostic_ctx is not None:
            action_logging.quiet_failure(self.diagnostic_ctx,error)


def context():
    return _CTX


def main(ctx=None):
    ctx = ctx or _CTX
    try:
        ctx.log(f"Starting HA Ops { ctx.addon_version() } on {ctx.host}:{ctx.port}")
        if not native_transition.startup(ctx):
            ctx.work_dir.mkdir(parents=True, exist_ok=True)
            ctx.repair_startup_state()
        from native_encryption import cleanup_scratch
        cleanup_scratch(ctx.native_workflow.data)
        direct_access.start(ctx)
        ctx.log_state_summary("Startup state")
        httpd = ThreadingHTTPServer((ctx.host, ctx.port), web.create_handler(ctx))
        httpd.diagnostic_ctx=ctx
        httpd.serve_forever()
    except Exception:
        error=sys.exc_info()[1]
        with action_logging.scope(ctx,'server_startup',observational=True) as action:
            action.capture(error);action.result=False
        raise


if __name__ == "__main__":
    try:main()
    except Exception:raise SystemExit(1) from None
