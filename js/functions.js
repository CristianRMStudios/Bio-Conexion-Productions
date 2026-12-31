/* CONEXIÓN STUDIOS — interactions and demo audio player */
(() => {
  // Cambia únicamente este correo para cambiar el destinatario de FormSubmit.
  const DESTINATION_EMAIL = 'ConexionProductions@outlook.es';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal sections when they enter and leave the viewport.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, {threshold: .14, rootMargin: '0px 0px -35px 0px'});
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add('is-visible'));

  // Pause the hero video when it is not visible to reduce CPU/network use.
  const heroVideo = $('.hero-video');
  if (heroVideo && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && document.visibilityState === 'visible') heroVideo.play().catch(()=>{});
        else heroVideo.pause();
      });
    }, {threshold: .12});
    videoObserver.observe(heroVideo);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroVideo.pause();
      else if (heroVideo.getBoundingClientRect().bottom > 0 && heroVideo.getBoundingClientRect().top < innerHeight) heroVideo.play().catch(()=>{});
    });
  }

  // Liquid pointer glow and subtle 3D movement on cards.
  document.addEventListener('pointermove', e => {
    document.documentElement.style.setProperty('--pointer-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--pointer-y', `${e.clientY}px`);
    $$('.tilt-card').forEach(card => {
      const rect = card.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
      const x = (e.clientX - rect.left) / rect.width - .5;
      const y = (e.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--ry', `${x * 5}deg`);
      card.style.setProperty('--rx', `${y * -5}deg`);
    });
  }, {passive:true});
  const musicSection=$('#musica');
  musicSection?.addEventListener('pointermove',e=>{
    const rect=musicSection.getBoundingClientRect();
    musicSection.style.setProperty('--music-x',`${((e.clientX-rect.left)/rect.width)*100}%`);
    musicSection.style.setProperty('--music-y',`${((e.clientY-rect.top)/rect.height)*100}%`);
  },{passive:true});
  $$('.tilt-card').forEach(card => card.addEventListener('pointerleave', () => {
    card.style.setProperty('--ry','0deg');
    card.style.setProperty('--rx','0deg');
  }));

  // Internal media: replace profilePhoto src and heroVideo source in index.html.
  // No visible upload controls are needed; the page remains clean and editable in code.
  function profileAccent() {
    const frame=$('.profile-frame');
    if(!frame||!profilePhoto)return;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    try{
      canvas.width=24;canvas.height=24;ctx.drawImage(profilePhoto,0,0,24,24);
      const data=ctx.getImageData(0,0,24,24).data;
      let r=0,g=0,b=0,count=0;
      for(let i=0;i<data.length;i+=4){if(data[i+3]>128){r+=data[i];g+=data[i+1];b+=data[i+2];count++;}}
      if(count){
        const color=`rgb(${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/count)})`;
        frame.style.setProperty('--profile-accent',color);
        frame.style.setProperty('--profile-accent-soft',color.replace('rgb','rgba').replace(')',',.22)'));
      }
    }catch(_){}
  }
  profilePhoto?.addEventListener('load',profileAccent,{once:true});
  if(profilePhoto?.complete)profileAccent();
  const emailInput=$('#emailInput'), emailSuggestions=$('#emailSuggestions');
  const ageInput=$('#ageInput'), guardianWrap=$('#guardianWrap'), guardianAuthorization=$('#guardianAuthorization');
  const domains=['gmail.com','outlook.com','hotmail.com','yahoo.com','proton.me','icloud.com'];
  function localPart(){return (emailInput?.value||'').split('@')[0];}
  function setEmailDomain(domain) {
    if(!emailInput)return;
    const local=localPart();
    if(local)emailInput.value=`${local}@${domain}`;
    else emailInput.placeholder=`nombre@${domain}`;
  }
  function updateSuggestions() {
    if(!emailSuggestions||!emailInput)return;
    const value=emailInput.value.trim();
    const local=value.includes('@')?value.split('@')[0]:value;
    const typedDomain=value.includes('@')?value.split('@')[1]||'':'';
    const available=typedDomain?domains.filter(d=>d.startsWith(typedDomain.toLowerCase())):domains;
    emailSuggestions.innerHTML='';
    available.forEach(domain=>{
      const option=document.createElement('option');
      option.value=local?`${local}@${domain}`:`nombre@${domain}`;
      emailSuggestions.appendChild(option);
    });
  }
  emailInput?.addEventListener('input',()=>{
    updateSuggestions();
  });
  function updateGuardian() {
    const age=Number(ageInput?.value||0);
    const guardianRequired=age>=17;
    guardianWrap.hidden=!guardianRequired;
    guardianAuthorization.required=guardianRequired;
    if(!guardianRequired)guardianAuthorization.checked=false;
  }
  ageInput?.addEventListener('input',updateGuardian);
  updateSuggestions();updateGuardian();
  $$('.compact-dropdown').forEach(dropdown=>{
    const trigger=dropdown.querySelector('.dropdown-trigger');
    trigger?.addEventListener('click',()=>{
      $$('.compact-dropdown').forEach(other=>{if(other!==dropdown)other.classList.remove('open');});
      dropdown.classList.toggle('open');
    });
    if(dropdown.dataset.type==='single'){
      dropdown.querySelectorAll('.dropdown-panel button').forEach(button=>button.addEventListener('click',()=>{
        const value=button.dataset.value;
        dropdown.querySelector('input[type="hidden"]').value=value;
        const label=dropdown.dataset.name==='experience'?'Experiencia':dropdown.dataset.name==='availability'?'Disponibilidad':dropdown.dataset.name==='age'?'Edad':dropdown.dataset.name==='country'?'País':'Área';
        trigger.firstChild.textContent=`${label}: ${value} `;
        dropdown.classList.add('has-value');
        dropdown.querySelectorAll('.dropdown-panel button').forEach(option=>option.classList.toggle('selected',option===button));
        dropdown.classList.remove('open');
        if(dropdown.dataset.name==='age')ageInput.dispatchEvent(new Event('input',{bubbles:true}));
      }));
    }
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.compact-dropdown'))$$('.compact-dropdown').forEach(d=>d.classList.remove('open'));});
  $$('.form-step input:not([type="hidden"]):not([type="checkbox"]), .form-step textarea').forEach(field=>{
    const updateFilled=()=>field.closest('label')?.classList.toggle('has-value',field.value.trim().length>0);
    field.addEventListener('input',updateFilled);
    field.addEventListener('change',updateFilled);
    updateFilled();
  });
  const ambientCanvas = $('#ambientCanvas');
  if (ambientCanvas) {
    const ctx = ambientCanvas.getContext('2d');
    const pointer = {x:innerWidth*.5,y:innerHeight*.5};
    let particles=[];
    function resizeAmbient() {
      const dpr=Math.min(devicePixelRatio||1,2);
      ambientCanvas.width=innerWidth*dpr;
      ambientCanvas.height=innerHeight*dpr;
      ambientCanvas.style.width=`${innerWidth}px`;
      ambientCanvas.style.height=`${innerHeight}px`;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count=innerWidth<650?24:46;
      particles=Array.from({length:count},()=>({
        x:Math.random()*innerWidth,y:Math.random()*innerHeight,
        vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,
        r:Math.random()*1.7+.45
      }));
    }

    const joinDialog=$('#joinDialog'), openJoin=$('#openJoin'), closeJoin=$('#closeJoin'), joinForm=$('#joinForm');
    const confirmationCheckbox=$('input[name="confirmation"]'), requestToast=$('#requestToast');
    let toastTimer;
    confirmationCheckbox?.addEventListener('change',()=>{
      clearTimeout(toastTimer);
      requestToast.classList.remove('hide');
      if(confirmationCheckbox.checked){
        requestToast.hidden=false;
        toastTimer=setTimeout(()=>{requestToast.classList.add('hide');setTimeout(()=>requestToast.hidden=true,280);},4200);
      }else{
        requestToast.hidden=true;
      }
    });
    const joinBlocked=localStorage.getItem('conexionJoinSubmitted')==='true';
    if(joinBlocked)$('.join-cta')?.remove();
    openJoin?.addEventListener('click',()=>joinDialog?.showModal());
    closeJoin?.addEventListener('click',()=>joinDialog?.close());
    joinDialog?.addEventListener('click',e=>{if(e.target===joinDialog)joinDialog.close();});
    let formStep=1;
    const steps=$$('.form-step'), progress=$$('.form-progress span'), prev=$('#formPrev'), next=$('#formNext'), submit=$('#formSubmit');
    function showStep(step) {
      formStep=step;
      steps.forEach(el=>el.classList.toggle('active',Number(el.dataset.step)===step));
      progress.forEach((el,i)=>el.classList.toggle('active',i<step));
      prev.hidden=step===1;
      next.hidden=step===4;
      submit.hidden=step!==4;
      joinForm?.scrollTo({top:0,behavior:'smooth'});
    }
    next?.addEventListener('click',()=>{
      const active=steps.find(el=>Number(el.dataset.step)===formStep);
      const invalid=[...active.querySelectorAll('input,textarea,select')].find(el=>!el.checkValidity());
      if(invalid){invalid.reportValidity();return;}
      showStep(Math.min(4,formStep+1));
    });
    prev?.addEventListener('click',()=>showStep(Math.max(1,formStep-1)));
    showStep(1);
    joinForm?.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(joinForm);
      const guardianText=guardianAuthorization?.checked?'Sí, autorización del tutor confirmada':'No requerida / no confirmada';
      const replyTo=String(data.get('email')||'');
      data.set('Nombre completo',String(data.get('name')||''));
      data.set('Correo electrónico',replyTo);
      data.set('Usuario o nombre artístico',String(data.get('artist')||'No especificado'));
      data.set('Edad',String(data.get('age')||'No especificada'));
      data.set('País',String(data.get('country')||'No especificado'));
      data.set('Área',String(data.get('areas')||'No especificada'));
      data.set('Experiencia',String(data.get('experience')||'No especificada'));
      data.set('Portafolio',String(data.get('portfolio')||'No especificado'));
      data.set('Disponibilidad',String(data.get('availability')||'No especificada'));
      data.set('Motivación',String(data.get('motivation')||''));
      data.set('Aportación',String(data.get('proposal')||''));
      data.set('Información adicional',String(data.get('extra')||'No especificada'));
      data.set('Autorización del tutor',guardianText);
      data.set('Confirmación','El solicitante confirmó que la información es correcta y acepta el contacto.');
      data.set('Estado','Pendiente de revisión');
      ['name','email','artist','age','country','areas','experience','portfolio','availability','motivation','proposal','extra','guardian','confirmation'].forEach(key=>data.delete(key));
      data.append('_subject','Solicitud de colaboración — Conexión Studios');
      data.append('_template','box');
      data.append('_captcha','false');
      data.append('_replyto',replyTo);
      const success=$('#formSuccess');
      success.hidden=false;
      success.textContent='Enviando solicitud…';
      joinForm.querySelector('button[type="submit"]').textContent='Enviando…';
      fetch(`https://formsubmit.co/ajax/${encodeURIComponent(DESTINATION_EMAIL)}`,{
        method:'POST',
        headers:{Accept:'application/json'},
        body:data
      }).then(response=>{
        if(!response.ok)throw new Error(`FormSubmit respondió ${response.status}`);
        return response.json();
      }).then(result=>{
        if(result.success!==true && result.success!== 'true')throw new Error('FormSubmit no confirmó el envío');
        success.textContent='Tu solicitud fue enviada. Estado: Pendiente de revisión.';
        joinForm.querySelector('button[type="submit"]').textContent='Solicitud enviada ✓';
        localStorage.setItem('conexionJoinSubmitted','true');
        setTimeout(()=>{
          joinDialog.close();
          $('.join-cta')?.remove();
        },2400);
      }).catch(error=>{
        success.textContent=`No se pudo enviar automáticamente: ${error.message}. Revisa la activación de FormSubmit.co y vuelve a intentar.`;
        joinForm.querySelector('button[type="submit"]').textContent='Enviar solicitud ↗';
      });
    });
    function drawAmbient() {
      ctx.clearRect(0,0,innerWidth,innerHeight);
      particles.forEach((p,i)=>{
        const dx=pointer.x-p.x,dy=pointer.y-p.y,d=Math.hypot(dx,dy);
        if(d<180){p.vx+=dx/d*.006;p.vy+=dy/d*.006;}
        p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;
        if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;
        if(p.y<0)p.y=innerHeight;if(p.y>innerHeight)p.y=0;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle='rgba(255,255,255,.24)';ctx.fill();
        particles.slice(i+1).forEach(q=>{
          const distance=Math.hypot(p.x-q.x,p.y-q.y);
          if(distance<105){
            ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
            ctx.strokeStyle=`rgba(255,255,255,${(1-distance/105)*.055})`;ctx.stroke();
          }
        });
      });
      requestAnimationFrame(drawAmbient);
    }
    document.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;},{passive:true});
    window.addEventListener('resize',resizeAmbient);
    resizeAmbient();drawAmbient();
  }

  // Derive credential accents from their photos; keep a curated fallback if CORS blocks sampling.
  const credentialCards=$$('.credential');
  credentialCards.forEach(card=>{
    const img=card.querySelector('img');
    const fallback=card.dataset.accent||'#ddd';
    const applyAccent=color=>{
      card.style.setProperty('--credential-accent',color);
      card.dataset.resolvedAccent=color;
    };
    const sample=()=>{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
      try{
        canvas.width=24;canvas.height=24;ctx.drawImage(img,0,0,24,24);
        const data=ctx.getImageData(0,0,24,24).data;
        let r=0,g=0,b=0,count=0;
        for(let i=0;i<data.length;i+=4){if(data[i+3]>128){r+=data[i];g+=data[i+1];b+=data[i+2];count++;}}
        if(count)applyAccent(`rgb(${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/count)})`);
        else applyAccent(fallback);
      }catch(_){applyAccent(fallback);}
    };
    if(img.complete)sample();else img.addEventListener('load',sample,{once:true});
    card.addEventListener('pointerenter',()=>{
      $('#colaboradores')?.style.setProperty('--section-accent',card.dataset.resolvedAccent||fallback);
    });
    card.addEventListener('pointerleave',()=>{
      $('#colaboradores')?.style.setProperty('--section-accent','#dc927d');
    });
  });

  // Mobile navigation.
  const menuToggle = $('.menu-toggle'), nav = $('.main-nav');
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? '✕' : '☰';
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menuToggle?.setAttribute('aria-expanded','false');
    if (menuToggle) menuToggle.textContent = '☰';
  }));

  // Soft UI click sound. Browsers require an explicit user opt-in.
  let soundsEnabled = false;
  let audioContext;
  const soundToggle = $('#soundToggle');
  function clickTone() {
    if (!soundsEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = 'sine'; osc.frequency.value = 620;
      gain.gain.setValueAtTime(.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .075);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime + .08);
    } catch (_) {}
  }
  soundToggle?.addEventListener('click', () => {
    soundsEnabled = !soundsEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundsEnabled));
    soundToggle.querySelector('span').textContent = `Sonidos: ${soundsEnabled ? 'activados' : 'apagados'}`;
    clickTone();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('a,button,.track-row')) clickTone();
  });

  // ============================================================
  // AUDIO ARCHIVE / APARTADO INTERNO VACÍO
  // ============================================================
  // Este bloque NO se muestra en la página. Sirve como espacio interno
  // para preparar datos sin agregar contenido al sitio.
  // Copia INTERNAL_RELEASE_TEMPLATE y agrega objetos a ep/album/single.
  const INTERNAL_RELEASE_TEMPLATE = {
    title: '',
    artist: '',
    duration: '',
    src: '',
    cover: '',
    coverUrl: ''
  };
  const INTERNAL_RELEASES = {
    ep: [],
    album: [],
    single: []
  };

  // ============================================================
  // AUDIO ARCHIVE / DATOS QUE SÍ APARECEN
  // ============================================================
  // title      = nombre visible de la canción.
  // artist     = nombre del artista / descripción visible.
  // duration   = texto visible, por ejemplo "3:42" o "Demo".
  // src        = URL/ruta del archivo MP3/M4A/OGG; vacío = Próximamente.
  // cover      = letra/símbolo visible en la miniatura antigua.
  // coverUrl   = ruta/URL de la portada que aparece en reproductor y Discography.
  // Demo EP and Album catalogue. Replace audio URLs with licensed tracks.
  const demoAudio = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
  const releases = {
    ep: [
     {title:'Español (Mexico)', artist:'Conexión Studios', duration:'3:15', src:'assets/Music/EP/Español (Mexico)/Outro Tutoriales.mp3', cover:'', coverUrl:'assets/Covers/CoverMex.jpeg'},
     {title:'Español (Latam)', artist:'Conexión Studios', duration:'4:54', src:'assets/Music/EP/Español (Latam)/Outro Tutoriales (Cumbion).mp3', cover:'', coverUrl:'assets/Covers/CoverLatam.jpeg'}
    ],
    album: [
     {title:'Las Aventuras De Barnaby', artist:'Conexión Productions', duration:'39:14', src:'assets/Music/Album/Las Aventuras de Barnaby (Tema principal)/Conexión Produccions - Las Aventuras De Barnaby.mp3', cover:'', coverUrl:'assets/Covers/CoverSound.png'},
    ],
    single: [
     {title:'Contra Todo (Acoustic)', artist:'Revision de Artista · Demo', duration:'No Definido', src:'assets/Music/Single/CT/ContraTodo(Acoustic).mp3', cover:'D', coverUrl:'https://img.magnific.com/vector-gratis/proximamente-fondo-diseno-efecto-luz-enfoque_1017-27277.jpg?semt=ais_hybrid&w=740&q=80'},
     {title:'No Me Van a Apagar', artist:'Revision de Artista · Demo', duration:'No Definido', src:'assets/Music/Single/NMVA/NoMeVanAPagar.mp3', cover:'D', coverUrl:'https://img.magnific.com/vector-gratis/proximamente-fondo-diseno-efecto-luz-enfoque_1017-27277.jpg?semt=ais_hybrid&w=740&q=80'},
     {title:'Sin Pensarlo (Versión Banda)', artist:'Revision de Artista · Demo', duration:'No Definido', src:'assets/Music/Single/SP/SinPensarlo(VersiónBanda).mp3', cover:'D', coverUrl:'https://img.magnific.com/vector-gratis/proximamente-fondo-diseno-efecto-luz-enfoque_1017-27277.jpg?semt=ais_hybrid&w=740&q=80'},
     {title:'Tus Ojos Alas 3 AM', artist:'Revision de Artista · Demo', duration:'No Definido', src:'assets/Music/Single/TOA3/TusOjosAlas3AM.mp3', cover:'D', coverUrl:'https://img.magnific.com/vector-gratis/proximamente-fondo-diseno-efecto-luz-enfoque_1017-27277.jpg?semt=ais_hybrid&w=740&q=80'},
     {title:'Qué Vas a Hacer (Versión Banda)', artist:'Revision de Artista · Demo', duration:'No Definido', src:'assets/Music/Single/QVAH/QuéVasaHacer(VersiónBandaInstrumental).mp3', cover:'+', coverUrl:'https://img.magnific.com/vector-gratis/proximamente-fondo-diseno-efecto-luz-enfoque_1017-27277.jpg?semt=ais_hybrid&w=740&q=80'}
    ]
  };
  let currentRelease='ep', currentIndex=0;
  const audio=$('#audioPlayer'), list=$('#trackList'), play=$('#playPause'), fill=$('.progress-fill'), progress=$('.progress-track');
  const albumFeature=$('.album-feature');
  const defaultCover=$('#albumCover img')?.src;
  function extractCoverColor(src,fallback='#e2bc68') {
    const img=new Image();
    img.crossOrigin='anonymous';
    img.onload=()=>{
      try {
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
        canvas.width=24;canvas.height=24;ctx.drawImage(img,0,0,24,24);
        const data=ctx.getImageData(0,0,24,24).data;
        let r=0,g=0,b=0,count=0;
        for(let i=0;i<data.length;i+=4){if(data[i+3]>128){r+=data[i];g+=data[i+1];b+=data[i+2];count++;}}
        if(count){const color=`rgb(${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/count)})`;$('#musica')?.style.setProperty('--section-accent',color);$('#musica')?.style.setProperty('--heading-accent',color);$('#musica')?.style.setProperty('--cover-accent',color);}
      } catch(_) { $('#musica')?.style.setProperty('--section-accent',fallback);$('#musica')?.style.setProperty('--heading-accent',fallback);$('#musica')?.style.setProperty('--cover-accent',fallback); }
    };
    img.onerror=()=>{$('#musica')?.style.setProperty('--section-accent',fallback);$('#musica')?.style.setProperty('--heading-accent',fallback);$('#musica')?.style.setProperty('--cover-accent',fallback);}
    img.src=src;
  }
  function applyTrackCover(track) {
    const cover=$('#albumCover img');
    if(cover){cover.src=track.coverUrl||defaultCover;extractCoverColor(cover.src);}
  }
  const title=$('#trackTitle'), artist=$('#trackArtist'), time=$('#timeDisplay'), status=$('#playerStatus');
  const formatTime = n => Number.isFinite(n) ? `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}` : '0:00';
  function renderList() {
    const tracks=releases[currentRelease];
    $('#trackCount').textContent=`${String(tracks.length).padStart(2,'0')} TRACKS`;
    list.innerHTML='';
    tracks.forEach((track,i)=>{
      const row=document.createElement('button');
      row.className='track-row'+(i===currentIndex?' current':'');
      row.type='button';
      row.innerHTML=`<span class="track-art"><img crossorigin="anonymous" src="${track.coverUrl||defaultCover}" alt=""></span><span class="track-details"><b>${track.title}</b><small>${track.artist}</small></span><span class="track-duration">${track.duration}</span>`;
      row.addEventListener('click',()=>loadTrack(i,true));
      list.appendChild(row);
    });
  }
  function loadTrack(index,autoplay=false) {
    const tracks=releases[currentRelease]; currentIndex=(index+tracks.length)%tracks.length;
    const track=tracks[currentIndex];
    title.textContent=track.title; artist.textContent=track.artist;
    applyTrackCover(track);
    $('#albumCover .cover-label').innerHTML=`${track.title.toUpperCase()}<br><small>CONEXIÓN STUDIOS</small>`;
    audio.pause();
    if(track.src){ audio.src=track.src; audio.load(); }
    else { audio.removeAttribute('src'); audio.load(); }
    status.textContent=track.src?'DEMO AUDIO':'PRÓXIMAMENTE';
    play.textContent='▶'; play.setAttribute('aria-label','Reproducir');
    fill.style.width='0%'; time.textContent='0:00 / 0:00';
    renderList();
    if(autoplay && track.src) {
      audio.play().then(()=>{
        play.textContent='Ⅱ';
        albumFeature?.classList.add('playing');
        fill.classList.add('playing');
      }).catch(()=>{
        status.textContent='NO SE PUDO REPRODUCIR · PRUEBA OTRO AUDIO';
      });
    }
  }
  function togglePlayback() {
    if(!audio.src) return;
    if(audio.paused) audio.play().then(()=>{
      play.textContent='Ⅱ';
      albumFeature?.classList.add('playing');
      fill.classList.add('playing');
    }).catch(()=>{
      status.textContent='NO SE PUDO REPRODUCIR · PRUEBA OTRO AUDIO';
    });
    else {audio.pause();play.textContent='▶';}
  }
  play?.addEventListener('click',togglePlayback);
  $('#prevTrack')?.addEventListener('click',()=>loadTrack(currentIndex-1,true));
  $('#nextTrack')?.addEventListener('click',()=>loadTrack(currentIndex+1,true));
  audio?.addEventListener('play',()=>{play.textContent='Ⅱ';fill.classList.add('playing');albumFeature?.classList.add('playing');});
  audio?.addEventListener('pause',()=>{play.textContent='▶';fill.classList.remove('playing');albumFeature?.classList.remove('playing');});
  audio?.addEventListener('timeupdate',()=>{
    const pct=audio.duration?audio.currentTime/audio.duration*100:0;
    fill.style.width=`${pct}%`; progress?.setAttribute('aria-valuenow',String(Math.round(pct)));
    time.textContent=`${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });
  audio?.addEventListener('ended',()=>{fill.classList.remove('playing');albumFeature?.classList.remove('playing');loadTrack(currentIndex+1,true);});
  progress?.addEventListener('click',e=>{
    if(!audio.duration)return; const r=progress.getBoundingClientRect();
    audio.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*audio.duration;
  });
  progress?.addEventListener('keydown',e=>{
    if(!audio.duration)return;
    if(e.key==='ArrowRight')audio.currentTime=Math.min(audio.duration,audio.currentTime+5);
    if(e.key==='ArrowLeft')audio.currentTime=Math.max(0,audio.currentTime-5);
  });
  $('#volume')?.addEventListener('input',e=>{
    audio.volume=Number(e.target.value);
    e.target.style.setProperty('--volume',`${Number(e.target.value)*100}%`);
  });
  $$('.release-tab').forEach(tab=>tab.addEventListener('click',()=>{
    $$('.release-tab').forEach(t=>t.classList.toggle('active',t===tab));
    currentRelease=tab.dataset.release;currentIndex=0;loadTrack(0,false);
  }));
  audio.volume=.75; renderList(); loadTrack(0,false);
  $('#year').textContent=new Date().getFullYear();

  // Highlight active section in the navigation.
  const sections=$$('main section[id]');
  if('IntersectionObserver' in window) {
    const navObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting) $$('.nav-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${entry.target.id}`));
      });
    },{rootMargin:'-35% 0px -55% 0px'});
    sections.forEach(section=>navObserver.observe(section));
  }
})();
