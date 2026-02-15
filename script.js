// script.js - bouton "Non" toujours dans le cadre de la question
document.addEventListener('DOMContentLoaded', () => {
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const card = document.getElementById('card');
  const question = document.getElementById('question');

  const SAFE_PADDING = 10; // espace entre le bouton et les bords du cadre

  // calcule une position aléatoire clamped à l'intérieur de l'élément "question"
  function randomPositionInsideQuestion(button) {
    // mesures relatives à l'élément question
    const parentRect = question.getBoundingClientRect();
    const btnRect = button.getBoundingClientRect();

    const parentWidth = parentRect.width;
    const parentHeight = parentRect.height;

    const maxX = parentWidth - btnRect.width - SAFE_PADDING;
    const maxY = parentHeight - btnRect.height - SAFE_PADDING;
    const minX = SAFE_PADDING;
    const minY = SAFE_PADDING;

    // si la zone est trop petite, renvoyer le centre
    if (maxX <= minX || maxY <= minY) {
      return {
        x: Math.max(minX, (parentWidth - btnRect.width) / 2),
        y: Math.max(minY, (parentHeight - btnRect.height) / 2)
      };
    }

    const x = Math.random() * (maxX - minX) + minX;
    const y = Math.random() * (maxY - minY) + minY;
    return { x, y };
  }

  // place le bouton en position absolue relative à l'élément question
  function placeButtonRelativeToQuestion(button, pos) {
    // s'assurer que question est positionnée pour servir de conteneur relatif
    const qStyle = window.getComputedStyle(question);
    if (qStyle.position === 'static') {
      question.style.position = 'relative';
    }

    button.style.position = 'absolute';
    button.style.left = `${Math.round(pos.x)}px`;
    button.style.top = `${Math.round(pos.y)}px`;
    const rot = (Math.random() - 0.5) * 14;
    button.style.transform = `rotate(${rot}deg)`;
    button.style.transition = 'left 220ms ease, top 220ms ease, transform 220ms ease';
  }

  // déplace le bouton "non" à l'intérieur du cadre question
  function moveNoButtonInsideQuestion() {
    // forcer reflow pour mesures à jour
    noBtn.getBoundingClientRect();
    const pos = randomPositionInsideQuestion(noBtn);
    placeButtonRelativeToQuestion(noBtn, pos);
  }

  // initialiser position du bouton non (droite du centre dans la zone question)
  function setInitialNoPosition() {
    // calculer position initiale basée sur la taille actuelle
    const qRect = question.getBoundingClientRect();
    const bRect = noBtn.getBoundingClientRect();
    const initialX = Math.min(qRect.width - bRect.width - SAFE_PADDING, qRect.width / 2 + 60);
    const initialY = (qRect.height - bRect.height) / 2;
    placeButtonRelativeToQuestion(noBtn, { x: initialX, y: initialY });
  }

  // comportement demandé : le bouton bouge uniquement quand on clique/tape dessus
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButtonInsideQuestion();
    try { noBtn.blur(); } catch (err) {}
  });

  // couvrir cas tactile rapide : ne pas déplacer sur touchstart, mais empêcher comportements indésirables
  noBtn.addEventListener('touchstart', (e) => {
    e.stopPropagation();
  }, { passive: true });

  // gérer clavier (Enter / Espace)
  noBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      moveNoButtonInsideQuestion();
    }
  });

  // gestion du bouton "oui" inchangée
  yesBtn.addEventListener('click', () => {
    card.style.transition = 'transform 400ms ease, opacity 400ms ease';
    card.style.transform = 'scale(0.98)';
    card.style.opacity = '0.95';

    setTimeout(() => {
      question.innerHTML = `
        <div class="congrats">
          <h2 class="ask">Youpi ! 💖</h2>
          <p style="text-align:center; color:#ffdfe0; margin:8px 0 18px;">
            Merci d'avoir dit oui. Clique sur le bouton pour m'écrire un petit message.
          </p>
          <div style="display:flex; justify-content:center;">
            <button id="messageBtn" class="btn btn-yes"><a href="https://wa.me/2290190482838"> Écris moi un message alors</a></button>
          </div>
        </div>
      `;
      card.style.transform = '';
      card.style.opacity = '';

      const messageBtn = document.getElementById('messageBtn');
      messageBtn.addEventListener('click', openMessagePrompt);
      launchHearts();
    }, 420);
  });

  function openMessagePrompt() {
    const text = prompt("Écris ton message:", "Tu rends mes journées plus belles...");
    if (text !== null) {
      const safe = escapeHtml(text);
      question.innerHTML = `
        <div style="text-align:center;">
          <h2 class="ask">Message envoyé 💌</h2>
          <p style="color:#ffdfe0; margin:12px 0;">Ton message :</p>
          <div style="background:rgba(255,255,255,0.03); padding:14px; border-radius:10px; color:#fff; max-width:640px; margin:0 auto;">
            ${safe}
          </div>
          <p style="margin-top:14px; color:#ffdfe0;">Merci — Bonne Saint‑Valentin !</p>
        </div>
      `;
    }
  }

  function escapeHtml(unsafe) {
    return unsafe
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;')
      .replaceAll('\n', '<br>');
  }

  function launchHearts() {
    const colors = ['#ff6b81','#ff9aa2','#ff4d6d','#ffb3c6'];
    for (let i=0;i<18;i++){
      const heart = document.createElement('div');
      heart.textContent = '❤';
      heart.style.position = 'absolute';
      heart.style.left = `${10 + Math.random()*80}%`;
      heart.style.top = `${-10 - Math.random()*20}%`;
      heart.style.fontSize = `${12 + Math.random()*28}px`;
      heart.style.opacity = `${0.7 + Math.random()*0.3}`;
      heart.style.color = colors[Math.floor(Math.random()*colors.length)];
      heart.style.pointerEvents = 'none';
      heart.style.transition = `transform ${4+Math.random()*3}s linear, top ${4+Math.random()*3}s linear, opacity 1s linear`;
      card.appendChild(heart);

      setTimeout(() => {
        heart.style.top = `${80 + Math.random()*20}%`;
        heart.style.transform = `translateY(0) rotate(${(Math.random()-0.5)*360}deg)`;
        heart.style.opacity = '0';
      }, 50 + i*80);

      setTimeout(() => {
        heart.remove();
      }, 7000);
    }
  }

  // initialisation
  setInitialNoPosition();

  // repositionner proprement si la fenêtre change de taille ou rotation (utile sur Android)
  window.addEventListener('resize', () => {
    // recalculer et s'assurer que le bouton reste dans le cadre question
    const btnRect = noBtn.getBoundingClientRect();
    const qRect = question.getBoundingClientRect();
    const relLeft = btnRect.left - qRect.left;
    const relTop = btnRect.top - qRect.top;

    const maxLeft = qRect.width - btnRect.width - SAFE_PADDING;
    const maxTop = qRect.height - btnRect.height - SAFE_PADDING;

    if (relLeft < SAFE_PADDING || relTop < SAFE_PADDING || relLeft > maxLeft || relTop > maxTop) {
      setInitialNoPosition();
    }
  });
});