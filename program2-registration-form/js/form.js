/* BUILD/BREAK '27 — client-side behaviour with jQuery.
   The same rules are checked again in PHP (api/register.php), because
   anything checked only in the browser can be bypassed. */
$(function () {
  var $form = $('#apply');
  var EVENT_DAY = new Date('2027-02-13');

  /* One rule per field: return an error message, or '' if the value is fine */
  var rules = {
    name: function (v) {
      return /^[A-Za-z][A-Za-z .'-]{2,59}$/.test(v) ? '' : 'Enter your full name (letters only, at least 3).';
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v) ? '' : 'Enter a valid e-mail address.';
    },
    phone: function (v) {
      return /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10-digit Indian mobile number.';
    },
    dob: function (v) {
      if (!v) return 'Enter your date of birth.';
      var age = (EVENT_DAY - new Date(v)) / (365.25 * 864e5);
      return age >= 16 && age <= 37 ? '' : 'You must be 16 or older on the event day.';
    },
    gender: required('Choose an option.'),
    college: function (v) { return v.length >= 3 ? '' : 'Enter your college name.'; },
    usn: function (v) {
      return /^[1-4][A-Z]{2}\d{2}[A-Z]{2}\d{3}$/.test(v.toUpperCase()) ? '' : 'USN looks like 1AB24CS001.';
    },
    branch: required('Choose your branch.'),
    semester: required('Choose your semester.'),
    team_name: function (v) {
      return !isTeam() || v.length >= 2 ? '' : 'Give your team a name.';
    },
    team_size: function (v) { return !isTeam() || v ? '' : 'Choose the team size.'; },
    tshirt: required('Choose a size.'),
    statement: function (v) {
      return v.length >= 30 ? '' : 'Write at least 30 characters (' + v.length + ' so far).';
    }
  };
  function required(msg) { return function (v) { return v ? '' : msg; }; }
  function isTeam() { return $('input[name=mode]:checked').val() === 'Team'; }

  /* Check one text/select field and show or clear its message */
  function checkField($input) {
    var rule = rules[$input.attr('name')];
    if (!rule) return true;
    var error = rule($.trim($input.val()));
    var $field = $input.closest('.field');
    $field.toggleClass('has-error', !!error).find('.error-msg').remove();
    if (error) $field.append($('<span class="error-msg">').text(error));
    return !error;
  }

  /* Radio groups and checkbox groups are checked as a whole */
  var groups = {
    track: function () { return $('input[name=track]:checked').length > 0; },
    'skills[]': function () { return $('input[name="skills[]"]:checked').length > 0; },
    food: function () { return $('input[name=food]:checked').length > 0; },
    consent: function () { return $('input[name=consent]').is(':checked'); }
  };
  var groupBox = { track: '.tracks', 'skills[]': '.chips', food: '.toggle--small', consent: '.check' };
  function checkGroup(name) {
    var ok = groups[name]();
    $(groupBox[name]).toggleClass('group-error', !ok);
    return ok;
  }

  /* Progress: a section is done when every rule inside it passes (silently) */
  function sectionDone($fs) {
    var done = true;
    $fs.find('input, select, textarea').each(function () {
      var name = $(this).attr('name');
      if (rules[name] && rules[name]($.trim($(this).val()))) done = false;
      if (groups[name] && !groups[name]()) done = false;
    });
    return done;
  }
  function updateProgress() {
    var count = 0;
    $form.find('fieldset').each(function () {
      var done = sectionDone($(this));
      $(this).toggleClass('is-done', done);
      $('.progress li[data-step=' + $(this).data('step') + ']').toggleClass('is-done', done);
      if (done) count++;
    });
    $('#pct').text(count * 20);
  }

  /* The note under the button counts what is still wrong, and hides at zero */
  function updateNote() {
    var count = $('.has-error, .group-error').length;
    $('.form-note').text(count + ' item' + (count > 1 ? 's need' : ' needs') + ' attention before you can submit.')
      .attr('hidden', count === 0);
    return count;
  }

  /* Validate on blur, then live once the user has seen an error */
  $form.on('blur', 'input, select, textarea', function () {
    if (rules[this.name]) checkField($(this));
    updateProgress();
  });
  $form.on('input change', 'input, select, textarea', function () {
    if ($(this).closest('.field').hasClass('has-error')) checkField($(this));
    if (groups[this.name]) checkGroup(this.name);
    updateProgress();
    if (!$('.form-note').is('[hidden]')) updateNote();
  });

  /* Only digits in the phone field; USN in capitals */
  $('input[name=phone]').on('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 10); });
  $('input[name=usn]').on('input', function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });

  /* Show team fields only for team entries */
  $('input[name=mode]').on('change', function () {
    var $team = $('.team');
    if (isTeam()) { $team.hide().removeAttr('hidden').slideDown(200); }
    else { $team.slideUp(200, function () { $team.attr('hidden', true); }); $team.find('.field').removeClass('has-error').find('.error-msg').remove(); }
  });

  /* Live character counter for the statement */
  $('textarea[name=statement]').on('input', function () {
    var n = $(this).val().length;
    $('#count').text(n);
    $('.counter').toggleClass('is-ok', $.trim($(this).val()).length >= 30);
  });

  /* On submit: check everything, then let the browser post to PHP */
  $form.on('submit', function (e) {
    var ok = true;
    $form.find('input, select, textarea').each(function () {
      if (rules[this.name] && !checkField($(this))) ok = false;
    });
    $.each(groups, function (name) { if (!checkGroup(name)) ok = false; });
    updateProgress();

    if (!ok) {
      e.preventDefault();
      updateNote();
      var $first = $('.has-error, .group-error').first();
      $('html, body').animate({ scrollTop: $first.offset().top - 90 }, 300);
      $first.find('input, select, textarea').first().trigger('focus');
      return;
    }
    updateNote();
    $form.find('.submit').prop('disabled', true).html('Sending&hellip;');
  });

  /* If the page comes back from the browser cache, re-enable the button */
  $(window).on('pageshow', function () {
    $form.find('.submit').prop('disabled', false).html('Submit application <span aria-hidden="true">→</span>');
    updateProgress();
  });
});
