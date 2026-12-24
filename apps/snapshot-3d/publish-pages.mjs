// Publish the atlas to the gh-pages branch that GitHub Pages serves.
// Ships the prepared grid only: the reference photographs stay out of the site.
import {execFileSync, execSync} from 'node:child_process';
import {cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const app=import.meta.dirname, root=resolve(app,'../..');
const run=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const capture=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,encoding:'utf8'}).trim();

// 1. Build without the photo-viewpoint selector; the frames are not part of the site.
execSync('npm run build:atlas',{cwd:root,stdio:'inherit',env:{...process.env,VITE_PHOTO_REVIEW:'0'}});
const dist=join(app,'dist');

// 2. Remove the reference photographs and keep Pages from running Jekyll.
rmSync(join(dist,'photo-review'),{recursive:true,force:true});
writeFileSync(join(dist,'.nojekyll'),'');

// 3. Replace the atlas's own top-level files on gh-pages. The branch also holds the playable game
// (play/) and the review pages (review/), so everything the atlas does not ship stays as it is.
const entries=readdirSync(dist);
const clash=entries.filter(name=>['play','review','.git'].includes(name));
if(clash.length)throw Error(`dist must not contain ${clash.join(', ')}: those paths on the site are not the atlas's.`);
const origin=capture('git',['remote','get-url','origin'],root);
if(!origin)throw Error('Add a git remote named origin before publishing.');
const scratch=mkdtempSync(join(tmpdir(),'bs-pages-'));
try{
  if(capture('git',['ls-remote','--heads','origin','gh-pages'],root)){
    // Keep line endings as stored, so files the atlas does not own never show up as changed.
    run('git',['clone','-q','--depth','1','--single-branch','--branch','gh-pages','-c','core.autocrlf=false',origin,scratch]);
  }else{
    run('git',['init','-q'],scratch);
    run('git',['checkout','-q','-b','gh-pages'],scratch);
    run('git',['remote','add','origin',origin],scratch);
  }
  for(const name of entries){
    rmSync(join(scratch,name),{recursive:true,force:true});
    cpSync(join(dist,name),join(scratch,name),{recursive:true});
  }
  run('git',['add','-A'],scratch);
  if(!capture('git',['status','--porcelain'],scratch)){
    console.log('The published atlas is already up to date.');
  }else{
    run('git',['-c','user.name=atlas','-c','user.email=atlas@localhost','commit','-q','-m','Publish the January 1984 atlas'],scratch);
    // Never force: if someone else published meanwhile, git refuses and a second run picks up their version.
    run('git',['push','origin','gh-pages'],scratch);
    console.log('Published',dist,'to',origin,'gh-pages');
  }
}finally{
  rmSync(scratch,{recursive:true,force:true});
}
