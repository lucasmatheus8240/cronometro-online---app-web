    // Elementos
    const timeEl = document.getElementById('time');
    const startStopBtn = document.getElementById('startStopBtn');
    const resetBtn = document.getElementById('resetBtn');
    const themeSwitch = document.getElementById('themeSwitch');

    // Estado do cronômetro
    let running = false;
    let startTime = 0;      // timestamp quando iniciou (em ms)
    let elapsed = 0;        // tempo acumulado quando pausado (em ms)
    let rafId = null;

    // Formata ms para HH:MM:SS.mmm
    function formatTime(ms){
      const totalMs = Math.max(0, Math.floor(ms));
      const hours = Math.floor(totalMs / 3600000);
      const minutes = Math.floor((totalMs % 3600000) / 60000);
      const seconds = Math.floor((totalMs % 60000) / 1000);
      const milliseconds = totalMs % 1000;
      return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(milliseconds).padStart(3,'0')}`;
    }

    // Atualiza a exibição usando requestAnimationFrame para suavidade
    function update(){
      const now = performance.now();
      const diff = elapsed + (running ? (now - startTime) : 0);
      timeEl.textContent = formatTime(diff);
      if(running) rafId = requestAnimationFrame(update);
    }

    // Inicia o cronômetro
    function start(){
      if(running) return;
      running = true;
      startTime = performance.now();
      startStopBtn.textContent = 'Pausar';
      startStopBtn.classList.remove('start');
      startStopBtn.classList.add('stop');
      startStopBtn.setAttribute('aria-pressed','true');
      rafId = requestAnimationFrame(update);
    }

    // Pausa o cronômetro
    function stop(){
      if(!running) return;
      running = false;
      const now = performance.now();
      elapsed += now - startTime;
      startStopBtn.textContent = 'Iniciar';
      startStopBtn.classList.remove('stop');
      startStopBtn.classList.add('start');
      startStopBtn.setAttribute('aria-pressed','false');
      if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
    }

    // Alterna iniciar/pausar
    startStopBtn.addEventListener('click', ()=>{
      if(running) stop(); else start();
    });

    // Zerar
    resetBtn.addEventListener('click', ()=>{
      // Se estiver rodando, parar e zerar
      if(running) {
        stop();
      }
      elapsed = 0;
      timeEl.textContent = formatTime(0);
    });

    // Teclas de atalho (space para iniciar/parar, r para zerar, t para tema)
    window.addEventListener('keydown', (e)=>{
      if(e.code === 'Space'){
        e.preventDefault();
        startStopBtn.click();
      } else if(e.key.toLowerCase() === 'r'){
        resetBtn.click();
      } else if(e.key.toLowerCase() === 't'){
        themeSwitch.click();
      }
    });

    // Tema: verifica preferencia em localStorage ou usa prefer-color-scheme
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('cronometro-theme');
    function applyTheme(theme){
      if(theme === 'dark'){
        root.setAttribute('data-theme','dark');
        themeSwitch.setAttribute('aria-pressed','true');
      } else {
        root.removeAttribute('data-theme');
        themeSwitch.setAttribute('aria-pressed','false');
      }
    }

    if(savedTheme){
      applyTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }

    themeSwitch.addEventListener('click', ()=>{
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('cronometro-theme', next);
    });

    // Inicializa display
    timeEl.textContent = formatTime(0);
