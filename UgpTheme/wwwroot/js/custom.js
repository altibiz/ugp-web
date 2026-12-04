function _serializeForm($form) {
	var result = {};
	$.each($form.serializeArray(), function (i, field) {
		result[field.name] = field.value.trim() || null;
	});
	return result;
}

// Before a login / forgot-password form is submitted, asks /api/LegacyAccount to resolve what the
// user typed (username, email or OIB from the old portal) to their account's username, then submits.
// formId: the form's id or class. userInputId / passInputId: the inputs' name attributes
// (OrchardCore prefixes them, e.g. LoginForm.UserName, so they differ from the ids).
function interceptLogin(formId, userInputId, passInputId) {
	var $form = $('#' + formId);
	if (!$form.length) $form = $('form.' + formId);

	$form.on('submit', function (e) {
		var $this = $(this);
		var frmData = _serializeForm($this);
		var userName = frmData[userInputId];

		// Nothing to resolve: let the server validate the empty field.
		if (!userName) return;

		e.preventDefault();
		$.ajax({
			type: 'POST',
			url: '/api/LegacyAccount',
			data: JSON.stringify({ userName: userName, password: passInputId ? frmData[passInputId] : null }),
			contentType: 'application/json; charset=utf-8',
			success: function (usr) {
				$this.find('[name="' + userInputId + '"]').val(usr);
				$this.off('submit');
				$this.trigger('submit');
			},
			error: function (err) {
				if (err.status === 400 && err.responseJSON && err.responseJSON.detail) {
					var $summary = $this.find('.validation-summary-valid, .validation-summary-errors').first();
					if (!$summary.length) $summary = $('<div class="text-danger mb-3"></div>').prependTo($this);
					$summary.text(err.responseJSON.detail);
				}
				console.log(err);
			}
		});
	});
}