import subprocess, os, tempfile, json, urllib.request, urllib.error, re, time, pathlib, shutil
root=str(pathlib.Path(__file__).resolve().parents[1])
store=tempfile.mkdtemp(prefix='fullheart-publisher-check-')
env=dict(os.environ,LEDGER_DATA_DIR=store,LEDGER_PUBLISHER_PORT=os.environ.get('LEDGER_TEST_PORT','3094'))
server=subprocess.Popen(['node','scripts/publisher.mts'],cwd=root,env=env,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
base='http://127.0.0.1:'+env['LEDGER_PUBLISHER_PORT'];cookie=''
def request(path,method='GET',data=None,origin=base,authenticated=True):
 h={}
 if authenticated and cookie:h['Cookie']=cookie
 if data is not None:h.update({'Content-Type':'application/json','Origin':origin})
 req=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,method=method,headers=h)
 try:
  with urllib.request.urlopen(req) as r:return r.status,r.read(),r.headers
 except urllib.error.HTTPError as e:return e.code,e.read(),e.headers
try:
 link=None
 for _ in range(4):
  line=server.stdout.readline()
  if 'Open on this Mac:' in line:link=line.split(': ',1)[1].strip();break
 assert link,'publisher did not start'
 assert request('/api/records',authenticated=False)[0]==401
 # Do not follow bootstrap redirect without retaining its cookie.
 class NoRedirect(urllib.request.HTTPRedirectHandler):
  def redirect_request(self,*a):return None
 try:urllib.request.build_opener(NoRedirect).open(link)
 except urllib.error.HTTPError as e:
  assert e.code==303;cookie=e.headers['Set-Cookie'].split(';')[0]
 assert cookie
 assert request('/')[0]==200
 assert request('/api/records','POST',{'record':{}},origin='https://elsewhere.invalid')[0]==403
 now=time.strftime('%Y-%m-%d',time.gmtime())
 def record(i):return dict(slug=f'test-publication-{i}',subtitle='TEST ONLY · Temporary company',title=f'Test publication {i}',description='Isolated functional check, not a real company commitment.',publicationDate=now,targetDelivery=now,status='In progress',sections=[dict(title='Test evidence',text='<script>test</script> must remain plain text.')])
 r=record(0)
 assert request('/api/records','POST',{'record':dict(r,publicationDate='2026-02-30')})[0]==400
 assert request('/api/records','POST',{'record':dict(r,privateData='must reject')})[0]==400
 for i in range(8):
  r=record(i)
  assert request('/api/records','POST',{'record':r})[0]==201
  assert request('/api/records/'+r['slug']+'/publish','POST',{'expectedVersion':1})[0]==400
  assert request('/api/records/'+r['slug']+'/publish','POST',{'expectedVersion':1,'approvePublication':True})[0]==200
 r=record(0)
 assert request('/api/records','POST',{'record':r})[0]==400
 r['title']='Edited title'
 assert request('/api/records/'+r['slug'],'PUT',{'record':r,'expectedVersion':1})[0]==400
 status,body,_=request('/api/records/'+r['slug'],'PUT',{'record':r,'expectedVersion':2})
 saved=json.loads(body);assert status==200 and saved['state']=='draft' and saved['version']==3
 history=json.loads(request('/api/records/'+r['slug']+'/history')[1]);assert [x['version'] for x in history]==[2,1]
 assert history[0]['record']['title']=='Test publication 0' and history[0]['state']=='published'
 assert request('/api/records/'+r['slug']+'/publish','POST',{'expectedVersion':3,'approvePublication':True})[0]==200
 assert request('/api/records/'+r['slug']+'/unpublish','POST',{'expectedVersion':4})[0]==200
 saved=json.loads(pathlib.Path(store,r['slug']+'.json').read_text());assert saved['state']=='draft' and saved['version']==5
 assert pathlib.Path(store,r['slug']+'.json').stat().st_mode&0o777==0o600
 result=subprocess.run(['npm','run','ledger','--','list'],cwd=root,env=env,capture_output=True,text=True)
 assert result.returncode==0 and 'version 5' in result.stdout
 assert len(json.loads(request('/api/records')[1]))==8
 source=dict(record(90),kind='publication')
 progress=dict(record(91),kind='progress',sourcePublicationSlug=source['slug'])
 assert request('/api/records','POST',{'record':progress})[0]==400
 assert request('/api/records','POST',{'record':source})[0]==201
 invalid=dict(record(92),sourcePublicationSlug='test-publication-1')
 assert request('/api/records','POST',{'record':invalid})[0]==400
 image=dict(src='/progress-demo/ledger-design.png',alt='Test design',caption='Illustrative reference',illustrative=True)
 assert request('/api/records','POST',{'record':dict(progress,media=[dict(image,src='https://invalid.test/image.png')])})[0]==400
 assert request('/api/records','POST',{'record':dict(progress,media=[dict(image,src='/progress-demo/missing.png')])})[0]==400
 assert request('/api/records','POST',{'record':dict(progress,media=[image])})[0]==201
 persisted=json.loads(pathlib.Path(store,progress['slug']+'.json').read_text())['record']
 assert persisted['sourcePublicationSlug']==source['slug'] and persisted['media'][0]['illustrative'] is True
 print('PASS: original-publication relationships, invalid/missing image rejection and persisted media metadata.')
 print('PASS: authentication, same-origin protection, validation, duplicate/stale writes, 8 publications, publish approval, editing/withdrawal, revision history, cross-process persistence and private file mode.')
 if os.environ.get('LEDGER_KEEP_TEST_STORE'):print('Isolated visual test store: '+store)
finally:
 server.terminate();server.wait(timeout=10)
 if not os.environ.get('LEDGER_KEEP_TEST_STORE'):shutil.rmtree(store)
