/* =============================================================
   NERA — "Ask NERA" assistant
   A lightweight, fully client-side FAQ matcher: it looks for
   keywords in what's typed and points to the right page. There
   is no backend and no real AI here. Included on every page.
   ============================================================= */
(function () {
  'use strict';

  var fab = document.getElementById('chatFab');
  var panel = document.getElementById('chatPanel');
  var messages = document.getElementById('chatMessages');
  var form = document.getElementById('chatForm');
  var input = document.getElementById('chatInput');
  var suggestions = document.getElementById('chatSuggestions');

  if (!fab || !panel || !form || !input || !messages) return;

  var KB = [
    { keys: ['join', 'member', 'sign up', 'signup', 'whatsapp', 'group'],
      reply: "You can join NERA through our Google Group or WhatsApp group — both are linked on the Team page.",
      href: 'team.html', label: 'Go to Team' },
    { keys: ['intern', 'vsp', 'visiting', 'school', 'placement', 'opportunit'],
      reply: "Research internships, visiting students' programmes, and summer and winter schools are listed under Opportunities on the Announcements page.",
      href: 'announcement.html#opportunities', label: 'Go to Opportunities' },
    { keys: ['announcement', 'workshop', 'training', 'seminar', 'meeting', 'presentation'],
      reply: "Astronomy workshops and training, scientific meetings and conferences, and student research presentations are announced on the Announcements page.",
      href: 'announcement.html', label: 'Go to Announcements' },
    { keys: ['contact', 'email', 'mail', 'reach'],
      reply: "You'll find NERA's email and group details on the Contact page.",
      href: 'contact.html', label: 'Go to Contact' },
    { keys: ['gallery', 'photo', 'picture', 'image'],
      reply: "Event photos and mission snapshots live in the Gallery.",
      href: 'gallery.html', label: 'Go to Gallery' },
    { keys: ['article', 'write', 'contribute', 'blog', 'history'],
      reply: "Members can contribute write-ups under Article, including a spot to pitch what you'd like to see next.",
      href: 'article.html', label: 'Go to Article' },
    { keys: ['conference', 'highlight', 'update', 'date'],
      reply: "Major highlights and NERA conference dates are on the Highlight page.",
      href: 'highlight.html', label: 'Go to Highlight' },
    { keys: ['vision', 'objective', 'mission', 'what is nera', 'about'],
      reply: "NERA's story, vision, and objectives are on the About page.",
      href: 'about.html', label: 'Go to About' },
    { keys: ['team', 'who runs', 'founder', 'committee'],
      reply: "Meet the people behind NERA on the Team page.",
      href: 'team.html', label: 'Go to Team' }
  ];

  function findAnswer(text) {
    var q = text.toLowerCase();
    for (var i = 0; i < KB.length; i++) {
      for (var j = 0; j < KB[i].keys.length; j++) {
        if (q.indexOf(KB[i].keys[j]) !== -1) return KB[i];
      }
    }
    return null;
  }

  function addBubble(text, who, link) {
    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble--' + who;
    bubble.textContent = text;

    if (link) {
      bubble.appendChild(document.createElement('br'));
      var a = document.createElement('a');
      a.href = link.href;
      a.className = 'chat-bubble-link';
      a.textContent = link.label + ' \u2192';
      bubble.appendChild(a);
    }

    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  function ask(text) {
    if (!text || !text.trim()) return;
    addBubble(text, 'user');

    var match = findAnswer(text);
    window.setTimeout(function () {
      if (match) {
        addBubble(match.reply, 'bot', { href: match.href, label: match.label });
      } else {
        addBubble("I couldn't find an exact match for that yet \u2014 try About, Team, Announcements, Gallery, Article or Contact from the menu, or email us from the Contact page.", 'bot');
      }
    }, 350);
  }

  function openPanel() {
    panel.classList.add('is-open');
    fab.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
    window.setTimeout(function () { input.focus(); }, 200);
  }

  function closePanel() {
    panel.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }

  fab.addEventListener('click', function () {
    if (panel.classList.contains('is-open')) {
      closePanel();
    } else {
      openPanel();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
  });

  document.addEventListener('click', function (event) {
    var inside = panel.contains(event.target) || fab.contains(event.target);
    if (!inside && panel.classList.contains('is-open')) closePanel();
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = input.value;
    input.value = '';
    ask(text);
  });

  if (suggestions) {
    var chips = suggestions.querySelectorAll('.chat-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        ask(this.getAttribute('data-q'));
      });
    }
  }
})();
