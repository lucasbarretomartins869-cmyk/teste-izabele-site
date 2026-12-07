/* Izabelle Benicio, estética facial e corporal.
   Sem dependências. Tudo anima em transform/opacity e respeita
   prefers-reduced-motion e economia de dados. */
(() => {
  'use strict';

  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = () => !!(navigator.connection && navigator.connection.saveData);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ---------------------------------------------------------------- */
  /* Cabeçalho e menu                                                 */
  /* ---------------------------------------------------------------- */
  const head = document.querySelector('.head');
  if (head) {
    const onScroll = () => head.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  const menu = document.querySelector('.menu');
  const menuBtn = document.querySelector('.menu-btn');
  if (menu && menuBtn) {
    const setMenu = (open) => {
      menu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      document.body.classList.toggle('menu-open', open);
      menu.toggleAttribute('inert', !open);
    };
    setMenu(false);
    menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Máscara por palavra                                              */
  /* ---------------------------------------------------------------- */
  const splitObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    },
    { threshold: 0.25 },
  );

  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    if (!text) return;
    el.textContent = '';
    text.split(' ').forEach((word, i) => {
      const mask = document.createElement('span');
      mask.className = 'mw';
      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.transitionDelay = i * 55 + 'ms';
      mask.appendChild(inner);
      el.appendChild(mask);
      if (i < text.split(' ').length - 1) el.appendChild(document.createTextNode(' '));
    });
    splitObserver.observe(el);
  });

  /* ---------------------------------------------------------------- */
  /* Revelação de seções                                              */
  /* ---------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' },
    );
    revealEls.forEach((el) => {
      if (reduce()) {
        el.classList.add('is-in');
        return;
      }
      el.classList.add('will-reveal');
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Luz líquida (WebGL)                                              */
  /* ---------------------------------------------------------------- */
  const fxCanvas = document.getElementById('fx');
  let fx = null;
  if (fxCanvas && !reduce() && !saveData()) {
    fx = (() => {
      const c = fxCanvas;
      const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!gl) return null;

      const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec3 c1,c2,c3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*1.7;
  float a=fbm(q+vec2(t*.045,0.));float b=fbm(q+a*1.6+vec2(0.,t*.035));
  vec3 col=mix(c1,c2,smoothstep(.18,.82,b));col=mix(col,c3,smoothstep(.55,.96,a*b*1.7));
  col+=(h(gl_FragCoord.xy+t)-.5)*.022;gl_FragColor=vec4(col,1.);}`;

      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const program = gl.createProgram();
      gl.attachShader(program, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(program, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uR = gl.getUniformLocation(program, 'r');
      const uT = gl.getUniformLocation(program, 't');
      const u1 = gl.getUniformLocation(program, 'c1');
      const u2 = gl.getUniformLocation(program, 'c2');
      const u3 = gl.getUniformLocation(program, 'c3');

      const hex = (name, fallback) => {
        const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
        return [1, 3, 5].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255);
      };
      const base1 = hex('--fx1', '#3a1524');
      const base2 = hex('--fx2', '#7b1e3e');
      const base3 = hex('--fx3', '#d8a6a0');
      const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

      let lastShift = -1;
      const setProgress = (p) => {
        const q = Math.round(p * 20) / 20;
        if (q === lastShift) return;
        lastShift = q;
        gl.uniform3fv(u1, mix(base1, base2, 0.24 * q));
        gl.uniform3fv(u2, mix(base2, base3, 0.28 * q));
        gl.uniform3fv(u3, mix(base3, base1, 0.2 * q));
      };

      const quality = innerWidth < 720 ? 0.5 : 0.75;
      const fit = () => {
        c.width = Math.max(2, (c.clientWidth * quality) | 0);
        c.height = Math.max(2, (c.clientHeight * quality) | 0);
        gl.viewport(0, 0, c.width, c.height);
        gl.uniform2f(uR, c.width, c.height);
      };
      fit();
      let resizeTimer = 0;
      addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(fit, 180);
      });

      let visible = true;
      let running = false;
      let previous = 0;
      const loop = (now) => {
        if (!visible || document.hidden) {
          running = false;
          return;
        }
        if (now - previous > 33) {
          previous = now;
          gl.uniform1f(uT, now / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        requestAnimationFrame(loop);
      };
      const start = () => {
        if (running || !visible || document.hidden) return;
        running = true;
        previous = 0;
        requestAnimationFrame(loop);
      };
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        start();
      }).observe(c);
      document.addEventListener('visibilitychange', start);
      start();

      return { setProgress };
    })();
  }

  /* ---------------------------------------------------------------- */
  /* Hero dirigido pelo scroll (desktop)                              */
  /* ---------------------------------------------------------------- */
  const hero = document.querySelector('[data-hero]');
  if (hero) {
    const bands = [...hero.querySelectorAll('.band')];
    const media = hero.querySelector('.hero-media');
    const mq = matchMedia('(min-width: 1024px) and (hover: hover) and (orientation: landscape)');
    const innerEls = bands.map((b) => b.querySelector('.band-inner'));

    let target = 0;
    let shown = -1;
    let raf = 0;
    let last = 0;

    const progress = () => {
      const r = hero.getBoundingClientRect();
      const travel = hero.offsetHeight - innerHeight;
      return travel > 0 ? clamp(-r.top / travel, 0, 1) : 0;
    };

    const isScrub = () => mq.matches && !reduce();

    const paint = (p) => {
      if (!isScrub()) return;
      const ranges = [
        [0, 0.31],
        [0.35, 0.65],
        [0.69, 1],
      ];
      bands.forEach((band, i) => {
        const [a, b] = ranges[i] || [0, 1];
        const last = i === ranges.length - 1;
        const fade = 0.035;
        const enter = i === 0 ? 1 : smooth(clamp((p - (a - fade)) / (fade * 2), 0, 1));
        const leave = last ? 1 : 1 - smooth(clamp((p - (b - fade)) / (fade * 2), 0, 1));
        const opacity = enter * leave;
        band.style.opacity = opacity.toFixed(3);
        band.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
        if (opacity < 0.05) band.setAttribute('aria-hidden', 'true');
        else band.removeAttribute('aria-hidden');
        const inner = innerEls[i];
        if (inner) {
          const local = clamp((p - a) / Math.max(0.001, b - a), 0, 1);
          inner.style.transform = `translate3d(0, ${((1 - local) * 14).toFixed(1)}px, 0)`;
        }
      });
      if (media) {
        const img = media.querySelector('img');
        if (img) img.style.transform = `scale(${(1 + 0.055 * (1 - p)).toFixed(4)})`;
      }
      if (fx) fx.setProgress(p);
    };

    const tick = (now) => {
      const dt = Math.min(80, now - (last || now));
      last = now;
      shown += (target - shown) * (1 - Math.pow(1 - 0.18, dt / 16.667));
      if (Math.abs(target - shown) < 0.0006) {
        shown = target;
        raf = 0;
        last = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      paint(shown);
    };

    const onScreen = () => {
      const r = hero.getBoundingClientRect();
      return r.bottom > -120 && r.top < innerHeight + 120;
    };

    const schedule = () => {
      if (!isScrub() || !onScreen()) return;
      if (raf === 0) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const applyMode = () => {
      const scrub = isScrub();
      hero.dataset.mode = scrub ? 'scrub' : 'static';
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (!scrub) {
        bands.forEach((b) => {
          b.style.opacity = '';
          b.style.pointerEvents = '';
          b.removeAttribute('aria-hidden');
        });
        innerEls.forEach((el) => el && (el.style.transform = ''));
        if (media) {
          const img = media.querySelector('img');
          if (img) img.style.transform = '';
        }
        if (fx) fx.setProgress(0);
        return;
      }
      target = progress();
      shown = target;
      paint(shown);
      schedule();
    };

    addEventListener('scroll', () => {
      // Reconcilia o modo: uma mudança de viewport pode chegar sem resize.
      if (isScrub() !== (hero.dataset.mode === 'scrub')) applyMode();
      if (!isScrub()) return;
      target = progress();
      schedule();
    }, { passive: true });
    addEventListener('resize', applyMode);
    addEventListener('orientationchange', applyMode);
    mq.addEventListener('change', applyMode);

    // O ResizeObserver pega mudanças de viewport que não emitem resize.
    let lastW = innerWidth;
    let lastH = innerHeight;
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (innerWidth === lastW && innerHeight === lastH) return;
        lastW = innerWidth;
        lastH = innerHeight;
        applyMode();
      }).observe(document.documentElement);
    }
    applyMode();

    if (media) {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          media.classList.add('is-in');
          io.disconnect();
        }
      });
      io.observe(media);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Segure para acender a luz                                        */
  /* ---------------------------------------------------------------- */
  document.querySelectorAll('[data-hold]').forEach((section) => {
    const btn = section.querySelector('.hold');
    const label = section.querySelector('.hold-label');
    if (!btn) return;
    let value = 0;
    let goal = 0;
    let lit = false;
    let frame = 0;

    const write = (v) => section.style.setProperty('--lift', v.toFixed(3));

    const loop = () => {
      value += (goal - value) * 0.12;
      if (Math.abs(goal - value) < 0.004) {
        value = goal;
        frame = 0;
      } else {
        frame = requestAnimationFrame(loop);
      }
      write(value);
    };

    const run = () => {
      if (frame) return;
      frame = requestAnimationFrame(loop);
    };

    const press = (on) => {
      if (reduce()) {
        value = goal = 1;
        write(1);
        section.classList.add('is-lit');
        if (label) label.textContent = 'Luz acesa';
        return;
      }
      goal = on ? 1 : lit ? 1 : 0;
      run();
    };

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      press(true);
      btn.setPointerCapture?.(e.pointerId);
    });
    const release = () => {
      if (value > 0.92) {
        lit = true;
        section.classList.add('is-lit');
        if (label) label.textContent = 'Luz acesa';
      }
      press(false);
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', () => {
      if (!lit) press(false);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        press(true);
      }
    });
    btn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') release();
    });
    btn.addEventListener('click', () => {
      if (!reduce() && value < 0.5) press(true);
    });
    write(0);
  });

  /* ---------------------------------------------------------------- */
  /* WhatsApp flutuante e barra fixa                                  */
  /* ---------------------------------------------------------------- */
  const float = document.querySelector('.wa-float');
  if (float) {
    let compact = false;
    addEventListener('scroll', () => {
      const next = window.scrollY > 620;
      if (next === compact) return;
      compact = next;
      float.classList.toggle('compact', next);
    }, { passive: true });
  }

  const bar = document.querySelector('.wa-bar');
  const finalSection = document.querySelector('.final');
  if (bar && finalSection) {
    new IntersectionObserver(
      ([entry]) => bar.classList.toggle('is-hidden', entry.isIntersecting),
      { threshold: 0.35 },
    ).observe(finalSection);
  }

  /* ---------------------------------------------------------------- */
  /* Mapa (só carrega depois do clique)                               */
  /* ---------------------------------------------------------------- */
  document.querySelectorAll('[data-map]').forEach((box) => {
    const btn = box.querySelector('[data-map-load]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const query = box.dataset.map || '';
      const frame = document.createElement('iframe');
      frame.src = 'https://www.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed';
      frame.title = 'Mapa com a localização da clínica no Setor Augusto José Valente, em Posse';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      box.textContent = '';
      box.appendChild(frame);
    });
  });

  /* ---------------------------------------------------------------- */
  /* Formulário: monta e abre o WhatsApp                              */
  /* ---------------------------------------------------------------- */
  const form = document.querySelector('[data-wa-form]');
  if (form) {
    const number = form.dataset.waForm;
    const error = form.querySelector('.form-error');
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('nome') || '').trim();
      const interest = String(data.get('interesse') || '').trim();
      const period = String(data.get('periodo') || '').trim();
      if (name.length < 2) {
        if (error) error.textContent = 'Escreva seu nome para a mensagem ficar completa.';
        form.querySelector('input[name="nome"]')?.focus();
        return;
      }
      if (error) error.textContent = '';
      const message = `Olá! Sou ${name}, vim pelo site. Gostaria de agendar uma avaliação. Interesse: ${interest}. Melhor período: ${period}.`;
      const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
      if (status) status.textContent = 'Abrindo o WhatsApp. Se não abrir, toque no botão abaixo.';
      window.open(url, '_blank', 'noopener');
      if (status && !status.querySelector('a')) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.className = 'link';
        link.textContent = 'Abrir o WhatsApp manualmente';
        status.appendChild(document.createElement('br'));
        status.appendChild(link);
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Cookies                                                          */
  /* ---------------------------------------------------------------- */
  const cookies = document.querySelector('[data-cookies]');
  if (cookies) {
    let stored = null;
    try {
      stored = localStorage.getItem('ib-cookies');
    } catch (err) {
      stored = '1';
    }
    if (!stored) {
      // O aviso só entra depois que a pessoa saiu do hero: não cobre o CTA principal.
      const revealCookies = () => {
        if (cookies.hasAttribute('hidden')) cookies.removeAttribute('hidden');
        removeEventListener('scroll', onScrollCookies)
      }
      const onScrollCookies = () => {
        if (window.scrollY > window.innerHeight * 0.7) revealCookies()
      }
      addEventListener('scroll', onScrollCookies, { passive: true })
      setTimeout(() => {
        if (window.scrollY > 20) revealCookies()
      }, 9000)
      cookies.querySelectorAll('[data-cookie-choice]').forEach((b) => {
        b.addEventListener('click', () => {
          try {
            localStorage.setItem('ib-cookies', b.dataset.cookieChoice);
          } catch (err) {
            /* modo privado: o banner apenas fecha */
          }
          cookies.classList.add('is-out');
          setTimeout(() => cookies.setAttribute('hidden', ''), 500);
        });
      });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Ano no rodapé                                                    */
  /* ---------------------------------------------------------------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
