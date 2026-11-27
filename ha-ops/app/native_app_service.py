"""Optional read-only Docker provenance for one installed App config file."""
import os
import re
import uuid
from pathlib import PurePosixPath
from native_git import GitFailure


def data(value):
    if not isinstance(value,dict):raise GitFailure('App identity observation unavailable')
    result=value.get('data',value)
    if not isinstance(result,dict):raise GitFailure('App identity observation unavailable')
    return result


def slug(value):
    if not isinstance(value,str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,100}',value):raise GitFailure('Exact installed App identity unavailable')
    return value


def info(ctx,name):
    value=data(ctx.call_supervisor('GET','/addons/'+slug(name)+'/info',timeout=8))
    identity={key:value.get(key) for key in ('slug','version','repository')}
    if identity['slug']!=name or any(not isinstance(v,str) or not v for v in identity.values()):raise GitFailure('Installed App identity unavailable')
    return identity,value.get('state')


def container(ctx,name):
    found=[]
    for prefix in ('app_','addon_'):
        exact=prefix+slug(name)
        row=ctx.docker_api.inspect_container(exact)
        if row is None:continue
        if not isinstance(row,dict) or row.get('Name')!='/'+exact or not isinstance(row.get('Id'),str) or not re.fullmatch('[a-f0-9]{64}',row['Id']):raise GitFailure('Docker App identity is ambiguous')
        found.append(row)
    if len(found)>1:raise GitFailure('Docker App identity is ambiguous')
    return found[0] if found else None


def canonical(value):
    if not isinstance(value,str) or not value.startswith('/') or value.startswith('//') or any(ord(c)<32 or ord(c)==127 for c in value) or str(PurePosixPath(value))!=value or '..' in PurePosixPath(value).parts:raise GitFailure('App bind provenance unavailable')
    return value


def bind(row,destination):
    mounts=row.get('Mounts')
    if not isinstance(mounts,list) or len(mounts)>200:raise GitFailure('App bind provenance unavailable')
    matching=[]
    for mount in mounts:
        if not isinstance(mount,dict):raise GitFailure('App bind provenance unavailable')
        dest=canonical(mount.get('Destination'))
        if destination==dest or destination.startswith(dest.rstrip('/')+'/'):matching.append((len(dest),mount))
    if not matching:raise GitFailure('App selected path is not bound')
    mount=max(matching,key=lambda pair:pair[0])[1]
    if sum(n==len(mount['Destination']) for n,_ in matching)!=1 or mount.get('Type')!='bind' or type(mount.get('RW')) is not bool:raise GitFailure('App bind provenance unavailable')
    return {key:mount[key] for key in ('Type','Source','Destination','RW')} | {'Source':canonical(mount.get('Source'))}


def host_boot(ctx):
    value=ctx.host_boot_id()
    try:valid=isinstance(value,str) and str(uuid.UUID(value))==value
    except (ValueError,TypeError,AttributeError):valid=False
    if not valid:raise GitFailure('Known valid host boot identity required for App lifecycle')
    return value


def witness(ctx,path):
    parts=path.split('/')
    if len(parts)<3 or parts[0]!='addon_configs':raise GitFailure('One mounted App file required')
    self_name=slug(data(ctx.call_supervisor('GET','/addons/self/info',timeout=8)).get('slug'))
    own=container(ctx,self_name)
    if own is None:raise GitFailure('Optional Docker inspection requires explicitly granted access')
    own_bind=bind(own,'/addon_configs/'+parts[1]+'/'+('/'.join(parts[2:])))
    if own_bind['Destination']!='/addon_configs' or not own_bind['RW']:raise GitFailure('HA Ops App-config bind differs')
    source=own_bind['Source']+'/'+parts[1]
    rows=ctx.get_installed_addons()
    if not isinstance(rows,list) or len(rows)>200:raise GitFailure('Installed App inventory unavailable')
    matches=[]
    for row in rows:
        name=slug(row.get('slug') if isinstance(row,dict) else None)
        if name==self_name:continue
        current=container(ctx,name)
        if current is None:continue
        if not isinstance(current.get('Mounts'),list):raise GitFailure('App bind provenance unavailable')
        for mount in current['Mounts']:
            if not isinstance(mount,dict) or mount.get('Type')!='bind' or mount.get('Source')!=source:continue
            dest=canonical(mount.get('Destination'));selected=dest.rstrip('/')+'/'+('/'.join(parts[2:]))
            mapped=bind(current,selected)
            if mapped['Source']!=source or mapped['Destination']!=dest:raise GitFailure('App selected path is hidden by another mount')
            identity,state=info(ctx,name)
            if state not in ('started','running'):raise GitFailure('Target App must be started for Review')
            matches.append(dict(identity=identity,container=current['Id'],mount=mapped))
    if len(matches)!=1:raise GitFailure('No unique installed App matches the selected config bind')
    return dict(matches[0],relative='/'.join(parts[2:]),self_slug=self_name,self_container=own['Id'],self_mount=own_bind,directory='/'.join(parts[:2]),boot=host_boot(ctx))


def observe(ctx,saved,stopped):
    identity,state=info(ctx,saved['identity']['slug'])
    if identity!=saved['identity'] or host_boot(ctx)!=saved['boot']:raise GitFailure('App installation or host changed; retain recovery')
    own=container(ctx,saved['self_slug'])
    if own is None:raise GitFailure('Optional Docker inspection unavailable; retain recovery')
    own_bind=bind(own,'/addon_configs/'+saved['directory'].split('/')[1])
    if own_bind!=saved['self_mount']:raise GitFailure('HA Ops App-config bind changed')
    current=container(ctx,identity['slug'])
    if stopped:
        if state!='stopped' or current is not None:raise GitFailure('App must be positively stopped with no target container')
    else:
        if state not in ('started','running') or current is None:raise GitFailure('App is not positively started')
        mount=bind(current,saved['mount']['Destination'].rstrip('/')+'/'+saved['relative'])
        if mount!=saved['mount']:raise GitFailure('Started App bind changed')
    jobs=data(ctx.call_supervisor('GET','/jobs/info',timeout=8)).get('jobs')
    def pending(rows):
        if not isinstance(rows,list):return True
        for row in rows:
            if not isinstance(row,dict) or type(row.get('done')) is not bool:return True
            if not row['done']:return True
            if pending(row.get('child_jobs',[])):return True
        return False
    if pending(jobs):raise GitFailure('Supervisor jobs unsettled; App effects fenced')
    return None if current is None else current['Id']
