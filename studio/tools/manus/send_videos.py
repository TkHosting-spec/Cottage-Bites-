import json, sys, subprocess, os
paths = sys.argv[1:]; parts = [{"type":"text","text":"More videos to save. Don't do any work on them: just send them straight back here as downloadable files, unchanged. No summary."}]
for p in paths:
    fname = os.path.basename(os.path.dirname(p)) + ' - ' + os.path.basename(p)
    for a in range(3):
        r = json.loads(subprocess.run(['curl','-sS','-m','30','-X','POST','https://api.manus.ai/v2/file.upload','-H','x-manus-api-key: dummy','-H','content-type: application/json','-d',json.dumps({'filename':fname})],capture_output=True,text=True).stdout)
        c = subprocess.run(['curl','-sS','-m','175','-o','/dev/null','-w','%{http_code}','-X','PUT','--upload-file',p,r['upload_url']],capture_output=True,text=True).stdout
        print(fname, c, flush=True)
        if c == '200': parts.append({"type":"file","file_id":r['file']['id']}); break
    else: sys.exit('upload failed: ' + p)
body = {"task_id":"dUEFz3prdXPQdmLapD2Pcg","message":{"content":parts}}
print(subprocess.run(['curl','-sS','-m','60','-X','POST','https://api.manus.ai/v2/task.sendMessage','-H','x-manus-api-key: dummy','-H','content-type: application/json','-d',json.dumps(body)],capture_output=True,text=True).stdout[:300])
