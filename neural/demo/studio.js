(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const film=new URLSearchParams(location.search).get('film')==='1';
  if(film)document.body.classList.add('film');
  if(location.protocol==='file:')$('guide-link').href='index.html';
  const model=window.StudioModel.fit(),draw=window.StudioDraw,total=32;
  const low=[6,25,57,38],base=[7,30,42,62],outside=[6,25,71,32];
  const format=(n,d=1)=>n.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const chapters=[
    {time:0,name:'Girante',title:'La geometria diventa un dato',text:'Cambiano il numero di pale e l’angolo d’uscita. Ogni coppia (Z, β) identifica una girante diversa.'},
    {time:5,name:'Ingressi',title:'Stessa girante, carico diverso',text:'Portata e pressione assoluta completano il caso. Le formule sintetiche forniscono due valori di riferimento per ciascuna condizione.'},
    {time:10,name:'Pesi',title:'L’errore corregge i pesi',text:'Per ogni gruppo di 24 esempi, la retropropagazione calcola come modificare i pesi. Lo spessore di ogni linea segue il peso effettivo della rete.'},
    {time:18,name:'Verifica',title:'Il test usa cinque giranti mai viste',text:'La validazione sceglie l’epoca '+model.best+'. Solo a quel punto misuriamo l’errore su cinque giranti tenute da parte per il test finale.'},
    {time:23,name:'Inferenza',title:'E se cala la pressione in ingresso?',text:'Aumentiamo la portata e riduciamo la pressione d’ingresso. Quando il margine scende sotto zero, la rete segnala un possibile rischio di cavitazione.'},
    {time:28,name:'Limite',title:'Fuori dominio occorre la CFD',text:'La portata supera 60 m³/h e la pressione scende sotto 35 kPa. Il modello non ha visto queste condizioni. Servono un nuovo calcolo CFD e una verifica sperimentale.'}
  ];
  const params=[
    ['Numero di pale',4,10,1,''],['Angolo d’uscita',15,45,1,'°'],['Portata',12,74,1,' m³/h'],['Pressione assoluta',25,110,1,' kPa']
  ];
  const inputs=[], outputs=[],stepButtons=[];
  let time=0,playing=false,manual=false,manualValues=base.slice(),frame=0,last=null,currentScope='',priorText='';
  function phaseAt(t){return Math.max(0,chapters.findLastIndex(c=>t>=c.time));}
  function mix(a,b,u){return a.map((v,i)=>Math.round(v+(b[i]-v)*u));}
  function ease(t){const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);}
  function current(){
    const ph=phaseAt(time);let values=base.slice(),epoch=0;
    if(manual)return {ph,values:manualValues.slice(),epoch:model.best};
    if(ph===0)values=mix([5,20,42,62],base,ease(time/4.55));
    if(ph===1){const pulse=Math.sin(Math.PI*(time-5)/5);values=mix(base,[7,30,52,48],pulse*pulse);}
    if(ph===2)epoch=Math.round(160*((time-10)/8)**1.35);
    if(ph>=3)epoch=model.best;
    if(ph===4)values=mix(base,low,ease((time-23)/2.9));
    if(ph===5)values=mix(low,outside,ease((time-28)/1.6));
    return {ph,values,epoch};
  }
  function node(tag,className,content){const item=document.createElement(tag);if(className)item.className=className;if(content!==undefined)item.textContent=content;return item;}
  function observation(label,value){const item=node('span');item.append(node('small','',label),document.createTextNode(value));return item;}
  function valuesPanel(title,pairs){
    $('scope-title').textContent=title;
    const cont=node('div','scope-info');pairs.forEach(([label,value])=>cont.append(observation(label,value)));
    $('scope-body').replaceChildren(cont);
  }
  function updateScope(ph,values,epoch,pred){
    const signature=[manual?'manual':ph,epoch,...values].join(',');
    if(signature===currentScope)return;currentScope=signature;
    if(!manual&&ph===2){
      $('scope-title').textContent='Errore normalizzato · scala logaritmica';
      if(!$('loss-chart')){
        const chart=node('canvas');chart.id='loss-chart';chart.setAttribute('role','img');chart.setAttribute('aria-label','Curve di errore di training e validazione lungo le epoche');
        const caption=node('div','chart-caption');caption.append(node('span','','Training'),node('span','pos','Validazione'),node('span'),node('span'));caption.children[2].id='selected-weight';caption.lastChild.id='nrmse';$('scope-body').replaceChildren(chart,caption);
      }
      $('selected-weight').textContent='w(Z, h₁) '+format(model.history[epoch].w[0],2);
      $('nrmse').textContent='Val '+format(model.history[epoch].val.nrmse,3);draw.chart($('loss-chart'),model,epoch);return;
    }
    if(!manual&&ph===3){valuesPanel('Errore assoluto medio · 80 casi di test', [['Perdita',format(model.blind.mae[0],2)+' kPa'],['Margine',format(model.blind.mae[1],2)+' kPa']]);return;}
    if(!manual&&ph===0){valuesPanel('Dati sintetici per geometria',[['Geometrie','25'],['Casi per girante','16'],['Totale','400']]);return;}
    if(!manual&&ph===5||manual&&pred.outside){valuesPanel('Condizioni richieste',[['Portata',values[2]+' m³/h'],['Ingresso',values[3]+' kPa ass.']]);return;}
    if(manual){valuesPanel('Riferimento sintetico per questo caso',[['Perdita',format(pred.ref[0])+' kPa'],['Margine',format(pred.ref[1])+' kPa']]);return;}
    valuesPanel('Condizioni del caso',[['Portata',values[2]+' m³/h'],['Ingresso',values[3]+' kPa ass.']]);
  }
  function syncPlay(){const b=$('play');b.textContent=playing?'Ⅱ Pausa':time>=total?'↺ Rivedi':'▶ Avvia';b.setAttribute('aria-label',playing?'Metti in pausa':time>=total?'Rivedi il racconto':'Avvia il racconto');}
  function paint(){
    const {ph,values,epoch}=current(),pred=model.predict(values,epoch);
    const title=manual?'Inferenza sulla tua girante':chapters[ph].title;
    if(title!==priorText){
      $('chapter-label').textContent=manual?'Modalità manuale':'Fase '+String(ph+1).padStart(2,'0')+' / 06';
      $('chapter-title').textContent=title;
      $('chapter-copy').textContent=manual?'La rete usa i pesi selezionati sulla validazione. Confronta la stima con la formula sintetica, oppure riprendi il racconto guidato.':chapters[ph].text;
      priorText=title;
    }
    $('loss').textContent=pred.outside?'—':format(pred.y[0]);$('margin').textContent=pred.outside?'—':format(pred.y[1]);
    const status=pred.outside?'Fuori dominio · confermare con CFD':epoch===0?'Pesi iniziali · rete da addestrare':!manual&&ph===2?'Addestramento in corso':pred.y[1]<=0?'Sotto la soglia · rischio di cavitazione':pred.y[1]<5?'Vicino alla soglia · verificare con CFD':'Margine di pressione positivo';
    const alert=pred.outside||epoch>0&&pred.y[1]<5;
    $('verdict').textContent=status;$('verdict').className='verdict'+(alert?' alert':!epoch?' quiet':'');document.querySelector('.outputs').classList.toggle('alert',alert);
    $('blade-label').textContent=values[0]+' pale';$('angle-label').textContent='β '+values[1]+'°';
    $('epoch').textContent='Epoca '+epoch+' / 160';$('clock').textContent=String(Math.floor(time)).padStart(2,'0')+' / 32 s';
    $('timebar').value=time;$('previous').disabled=ph===0&&!manual;$('next').disabled=ph===5&&!manual;
    inputs.forEach((input,i)=>{input.value=values[i];outputs[i].textContent=values[i]+params[i][4];});
    stepButtons.forEach((btn,i)=>{btn.classList.toggle('on',i===ph&&!manual);if(i===ph&&!manual)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');});
    const graphicTime=reduced.matches&&!film?0:time;
    draw.rotor($('rotor'),values,graphicTime,ph);draw.network($('net'),values,model,epoch,graphicTime);
    updateScope(ph,values,epoch,pred);syncPlay();
  }
  function stop(){playing=false;cancelAnimationFrame(frame);frame=0;last=null;syncPlay();}
  function tick(now){if(!playing)return;if(last!==null)time=Math.min(total,time+Math.max(0,(now-last)/1000));last=now;paint();if(time>=total){stop();return;}frame=requestAnimationFrame(tick);}
  function start(){if(playing)return;manual=false;if(time>=total)time=0;playing=true;last=null;paint();frame=requestAnimationFrame(tick);}
  function seek(t){stop();manual=false;time=Math.max(0,Math.min(total,Number(t)||0));paint();return window.studio.state();}
  function setInputs(values){if(values.length!==4||values.some(v=>!Number.isFinite(Number(v))))return;stop();manual=true;manualValues=values.map((v,i)=>Math.max(params[i][1],Math.min(params[i][2],Math.round(v))));paint();}
  chapters.forEach((chapter,i)=>{const b=node('button','',chapter.name);b.type='button';b.addEventListener('click',()=>seek(chapter.time));document.querySelector('.steps').append(b);stepButtons.push(b);});
  params.forEach(([name,min,max,step,unit],i)=>{
    const label=node('label','param'),t=node('span','',name),output=node('output'),input=node('input');input.type='range';input.min=min;input.max=max;input.step=step;input.id='parameter-'+i;input.setAttribute('aria-label',name+(unit?' ('+unit.trim()+')':''));output.htmlFor=input.id;
    input.addEventListener('input',()=>{const v=current().values;v[i]=Number(input.value);setInputs(v);});
    label.append(t,output,input);$('parameters').append(label);inputs.push(input);outputs.push(output);
  });
  $('play').onclick=()=>playing?stop():start();$('replay').onclick=()=>{seek(0);start();};
  $('previous').onclick=()=>seek(chapters[Math.max(0,phaseAt(time)-1)].time);$('next').onclick=()=>seek(chapters[Math.min(5,phaseAt(time)+1)].time);
  $('reset').onclick=()=>setInputs(base);$('timebar').oninput=e=>seek(e.target.value);
  $('method').onclick=()=>{stop();$('method-dialog').showModal();};$('close-method').onclick=()=>$('method-dialog').close();
  $('method-dialog').addEventListener('click',e=>{if(e.target===$('method-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  const stats=(set)=>set.mae.map(v=>format(v,2)).join(' / ')+' kPa';
  $('method-errors').textContent='La validazione seleziona l’epoca '+model.best+'. L’errore assoluto medio su perdita e margine è '+stats(model.history[model.best].train)+' per il training, '+stats(model.history[model.best].val)+' per la validazione e '+stats(model.blind)+' per il test separato.';
  window.studio={ready:true,duration:total,seek,play:start,pause:stop,setInputs,state(){const v=current();return {...v,time,manual,playing,prediction:model.predict(v.values,v.epoch),bestEpoch:model.best,blindMAE:model.blind.mae.slice()};}};
  window.renderAt=seek;
  window.addEventListener('resize',()=>{currentScope='';paint();});
  if(document.fonts)document.fonts.ready.then(()=>{currentScope='';paint();});
  paint();
  if(film&&!reduced.matches)start();
})();
