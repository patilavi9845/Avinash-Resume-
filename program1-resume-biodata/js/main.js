/* Avinash Patil (1BO24CS008) — Resume & Bio-data
   One jQuery file for all three pages. Each block runs only when its
   elements are on the page. */
$(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mark the current page in the navigation */
  var page = location.pathname.split('/').pop() || 'index.html';
  $('.nav__links a').filter(function () {
    var href = $(this).attr('href');
    return href === page || href === page + '.html';
  }).addClass('is-here').attr('aria-current', 'page');

  /* 2. Guilloche: the fine interlaced line patterns printed on passports and
        bank notes. Each pattern is drawn from sine waves and written into an
        empty <svg> as <path> elements. */
  function wavyRing(cx, cy, radius, amp, lines, waves, cls) {
    var out = '';
    for (var i = 0; i < lines; i++) {
      var phase = i / lines * Math.PI * 2, d = '';
      for (var s = 0; s <= 720; s++) {
        var t = s / 720 * Math.PI * 2;
        var r = radius + amp * Math.sin(waves * t + phase) * (0.75 + 0.25 * Math.cos(3 * t));
        d += (s ? 'L' : 'M') + (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1);
      }
      out += '<path class="' + cls + '" d="' + d + 'Z"/>';
    }
    return out;
  }
  function wavyBand(w, h, lines, cls) {
    var out = '';
    for (var i = 0; i < lines; i++) {
      var phase = i / lines * Math.PI * 2, d = '';
      for (var x = 0; x <= w; x += 4) {
        var y = h / 2 + h * 0.32 * Math.sin(x / w * Math.PI * 6 + phase)
                      + h * 0.12 * Math.sin(x / w * Math.PI * 22 - phase * 2);
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      out += '<path class="' + cls + '" d="' + d + '"/>';
    }
    return out;
  }
  var patterns = {
    rosette: function (w) {
      var c = w / 2;
      return wavyRing(c, c, c * 0.78, c * 0.14, 8, 30, 'g1')
           + wavyRing(c, c, c * 0.50, c * 0.10, 6, 18, 'g2')
           + wavyRing(c, c, c * 0.25, c * 0.07, 5, 10, 'g1');
    },
    seal: function (w) {
      var c = w / 2;
      return wavyRing(c, c, c * 0.72, c * 0.18, 4, 16, 'g1') + wavyRing(c, c, c * 0.34, c * 0.12, 3, 9, 'g2');
    },
    mark: function (w) {
      var c = w / 2;
      return wavyRing(c, c, c * 0.62, c * 0.26, 4, 7, 'g1');
    },
    band: function (w, h) {
      return wavyBand(w, h, 14, 'g1') + wavyBand(w, h * 0.6, 8, 'g2');
    }
  };
  $('svg[data-guilloche]').each(function () {
    var box = this.viewBox.baseVal;
    $(this).html(patterns[$(this).data('guilloche')](box.width, box.height));
    if ($(this).is('[data-draw]') && !calm) {
      // trace each line in, one after another
      $(this).find('path').each(function (i) {
        var len = this.getTotalLength();
        $(this).css({ strokeDasharray: len, strokeDashoffset: len, transitionDelay: (i * 18) + 'ms' });
      });
      var svg = this;
      setTimeout(function () { $(svg).addClass('is-drawn'); }, 60);
    }
  });

  /* 3. Let elements rise into place one after another */
  $('.rise').each(function (i) {
    var $el = $(this);
    setTimeout(function () { $el.addClass('is-in'); }, calm ? 0 : 80 * i);
  });

  /* 4. Machine-readable zone: the characters are typed out like a scanner reading them */
  $('.mrz span').each(function (i) {
    if (calm) return;
    var $line = $(this), text = $line.text(), n = 0;
    $line.text('');
    setTimeout(function type() {
      $line.text(text.slice(0, ++n));
      if (n < text.length) setTimeout(type, 16);
    }, 600 + i * 800);
  });

  /* 5. Identity card: tilts toward the pointer, and the shine follows it */
  var $card = $('#idcard');
  if ($card.length && !calm && window.matchMedia('(hover: hover) and (min-width: 900px)').matches) {
    $card.on('mousemove', function (e) {
      var box = this.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
      this.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
      this.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
      this.style.setProperty('--shine', (x * 100).toFixed(1) + '%');
    }).on('mouseleave', function () {
      this.style.setProperty('--rx', '0deg');
      this.style.setProperty('--ry', '0deg');
    });
  }

  /* 6. Live Bengaluru clock in the footer (IST = UTC + 5:30) */
  function tick() {
    var now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    $('#clock').text(('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2));
  }
  if ($('#clock').length) { tick(); setInterval(tick, 15000); }

  /* 7. E-mail is assembled only on click, so simple scrapers never see it */
  $('.js-email').on('click', function () {
    var address = ['avinashpatil.1bo24cs008', 'example.com'].join('@');
    $(this).replaceWith($('<a>', { 'class': $(this).attr('class').replace('js-email', ''), href: 'mailto:' + address, text: address }));
    copy(address, 'E-mail copied to clipboard');
  });

  /* 8. Print buttons (the print style sheet turns the page into a clean document) */
  $('.js-print').on('click', function () { window.print(); });

  /* 9. Resume: fill each five-step meter up to its value */
  $('.meter').each(function () {
    var level = $(this).data('value');
    $(this).children('i').slice(0, level).addClass('on');
    $(this).attr({ role: 'img', 'aria-label': level + ' of 5' });
  });

  /* 10. Resume: filter skills by level */
  $('.chip').on('click', function () {
    var level = $(this).data('filter');
    $(this).addClass('is-on').siblings().removeClass('is-on');
    $('.skill').each(function () {
      $(this).toggleClass('is-dim', level !== 'all' && $(this).data('level') !== level);
    });
  });
  /* 11. Resume: projects open and close one at a time */
  $('.proj__head').on('click', function () {
    var $proj = $(this).closest('.proj');
    var open = !$proj.hasClass('is-open');
    $proj.siblings('.is-open').removeClass('is-open')
      .find('.proj__head').attr('aria-expanded', false).end()
      .find('.proj__body').stop(true).slideUp(200);
    $proj.toggleClass('is-open', open);
    $(this).attr('aria-expanded', open);
    $proj.find('.proj__body').stop(true)[open ? 'slideDown' : 'slideUp'](220);
  });

  /* 12. Resume: highlight the section being read in the contents list */
  var $sections = $('.sec'), last = '';
  if ($sections.length) {
    $(window).on('scroll resize', function () {
      var y = $(window).scrollTop() + $(window).height() * 0.3;
      var current = $sections.first().attr('id');
      $sections.each(function () { if ($(this).offset().top <= y) current = this.id; });
      if ($(window).scrollTop() + $(window).height() >= $(document).height() - 4) {
        current = $sections.last().attr('id');     // at the very bottom, the last section is the one being read
      }
      if (current === last) return;
      last = current;
      var $link = $('.toc a').removeClass('is-current').filter('[href="#' + current + '"]').addClass('is-current');
      var toc = $('.toc')[0];   // on phones the list scrolls sideways: keep the current link in view
      if (toc.scrollWidth > toc.clientWidth) {
        $(toc).stop(true).animate({ scrollLeft: $link[0].offsetLeft - 16 }, 200);
      }
    }).trigger('scroll');
  }

  /* 13. Bio-data: today's date for the declaration */
  if ($('#today').length) {
    var d = new Date();
    $('#today').text(('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + d.getFullYear());
  }

  /* 14. Bio-data: copy the particulars as plain text for pasting into forms */
  $('.js-copy').on('click', function () {
    var lines = $('#particulars tr').map(function () {
      return $(this).children('th').text() + ': ' + $(this).children('td').text().trim();
    }).get();
    copy(lines.join('\n'), lines.length + ' lines copied');
  });

  /* Clipboard helper with a small confirmation */
  function copy(text, message) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () {
      $('.toast').text(message).stop(true, true).fadeIn(150).delay(1600).fadeOut(300);
    });
  }
});
