
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('reservationForm');
    const alertBox = document.getElementById('formAlert');

    const nameInput = document.getElementById('name');
    const surnameInput = document.getElementById('surname');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const guestsInput = document.getElementById('guests');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function showFeedback(input, message, valid) {
        input.classList.remove('is-valid', 'is-invalid');


        let fb = input.nextElementSibling;
        if (!fb || (!fb.classList.contains('valid-feedback') && !fb.classList.contains('invalid-feedback'))) {
            fb = document.createElement('div');
            input.parentNode.insertBefore(fb, input.nextSibling);
        }

        if (valid) {
            input.classList.add('is-valid');
            fb.className = 'valid-feedback';
            fb.textContent = message || 'Looks good.';
        } else {
            input.classList.add('is-invalid');
            fb.className = 'invalid-feedback';
            fb.textContent = message || 'Please fix this field.';
        }
    }

    function clearFeedback(input) {
        input.classList.remove('is-valid', 'is-invalid');
        const fb = input.nextElementSibling;
        if (fb && (fb.classList.contains('valid-feedback') || fb.classList.contains('invalid-feedback'))) {
            fb.remove();
        }
    }

    function validateName() {
        const v = nameInput.value.trim();
        if (!v) {
            showFeedback(nameInput, 'Name is required.', false);
            return { ok: false, msg: 'Name is required.' };
        }
        if (v.length < 2) {
            showFeedback(nameInput, 'Enter at least 2 characters.', false);
            return { ok: false, msg: 'Name is too short.' };
        }
        showFeedback(nameInput, 'Good name.', true);
        return { ok: true };
    }


    function validateSurname() {
        const v = surnameInput.value.trim();
        if (!v) {
            showFeedback(surnameInput, 'Surname is required.', false);
            return { ok: false, msg: 'Surname is required.' };
        }
        if (v.length < 2) {
            showFeedback(surnameInput, 'Enter at least 2 characters.', false);
            return { ok: false, msg: 'Surname is too short.' };
        }
        showFeedback(surnameInput, 'Looks good.', true);
        return { ok: true };
    }


    function validatePhone() {
        const raw = phoneInput.value;
        const digits = raw.replace(/\D/g, ''); // убираем всё, кроме цифр
        if (!digits) {
            showFeedback(phoneInput, 'Phone number is required.', false);
            return { ok: false, msg: 'Phone is required.' };
        }
        if (digits.length < 11) {
            showFeedback(phoneInput, 'Enter at least 11 digits (include country code).', false);
            return { ok: false, msg: 'Phone must contain at least 11 digits.' };
        }

        showFeedback(phoneInput, 'Phone looks valid.', true);
        return { ok: true };
    }

    function validateEmail() {
        const v = emailInput.value.trim();
        if (!v) {
            showFeedback(emailInput, 'Email is required.', false);
            return { ok: false, msg: 'Email is required.' };
        }
        if (!emailRegex.test(v)) {
            showFeedback(emailInput, 'Enter a valid email address.', false);
            return { ok: false, msg: 'Invalid email format.' };
        }
        showFeedback(emailInput, 'Email looks valid.', true);
        return { ok: true };
    }

    function validateGuests() {
        const val = guestsInput.value;
        if (!val) {
            showFeedback(guestsInput, 'Number of guests is required.', false);
            return { ok: false, msg: 'Guests is required.' };
        }
        const n = Number(val);
        if (!Number.isInteger(n) || n < 1 || n > 20) {
            showFeedback(guestsInput, 'Enter an integer between 1 and 20.', false);
            return { ok: false, msg: 'Guests out of range.' };
        }
        showFeedback(guestsInput, 'OK', true);
        return { ok: true };
    }


    nameInput.addEventListener('input', () => {
        if (nameInput.value.trim() === '') { clearFeedback(nameInput); return; }
        validateName();
    });
    surnameInput.addEventListener('input', () => {
        if (surnameInput.value.trim() === '') { clearFeedback(surnameInput); return; }
        validateSurname();
    });
    phoneInput.addEventListener('input', () => {
        if (phoneInput.value.trim() === '') { clearFeedback(phoneInput); return; }
        validatePhone();
    });
    emailInput.addEventListener('input', () => {
        if (emailInput.value.trim() === '') { clearFeedback(emailInput); return; }
        validateEmail();
    });
    guestsInput.addEventListener('input', () => {
        if (guestsInput.value.trim() === '') { clearFeedback(guestsInput); return; }
        validateGuests();
    });


    nameInput.addEventListener('blur', validateName);
    surnameInput.addEventListener('blur', validateSurname);
    phoneInput.addEventListener('blur', validatePhone);
    emailInput.addEventListener('blur', validateEmail);
    guestsInput.addEventListener('blur', validateGuests);

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        alertBox.innerHTML = '';

        const results = [
            validateName(),
            validateSurname(),
            validatePhone(),
            validateEmail(),
            validateGuests()
        ];

        const errors = results.filter(r => !r.ok).map(r => r.msg);

        if (errors.length > 0) {
            const alert = document.createElement('div');
            alert.className = 'alert alert-danger';
            alert.setAttribute('role', 'alert');

            const ul = document.createElement('ul');
            errors.forEach(err => {
                const li = document.createElement('li');
                li.textContent = err;
                ul.appendChild(li);
            });
            alert.appendChild(document.createTextNode('Please fix the following:'));
            alert.appendChild(document.createElement('br'));
            alert.appendChild(ul);

            alertBox.appendChild(alert);

            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) firstInvalid.focus({ preventScroll: false });
            return;
        }

        const success = document.createElement('div');
        success.className = 'alert alert-success';
        success.setAttribute('role', 'alert');
        success.textContent = 'All fields valid — ready to submit.';
        alertBox.appendChild(success);

    });
});
