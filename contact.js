const form = document.querySelector('#inquiry');
const packageField = form.elements.namedItem('package');
const requestedPackage = new URLSearchParams(location.search).get('package');
if ([...packageField.options].some((option) => option.value === requestedPackage)) {
  packageField.value = requestedPackage;
}

if (new URLSearchParams(location.search).get('test') === '1') {
  enableTestInquiry();
} else if (!form.hasAttribute('action')) {
  enableEmailDraft();
}

function enableTestInquiry() {
  const submit = form.querySelector('button[type="submit"]');
  const hint = form.querySelector('.hint');
  const status = document.createElement('p');
  status.className = 'hint';
  status.setAttribute('role', 'status');
  hint.textContent = 'Test mode. Use sample details. Nothing is sent or saved.';
  submit.textContent = 'Send test inquiry';
  submit.disabled = false;
  form.append(status);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = 'Test complete. The form accepted your details and did not send an email.';
  });
}

function enableEmailDraft() {
  const recipient = 'apartmentblogco@gmail.com';
  const draft = document.querySelector('#inquiry-draft');
  const draftText = document.querySelector('#draft-text');
  const draftStatus = document.querySelector('#draft-status');
  const gmailLink = document.querySelector('#draft-gmail');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const subject = 'Apartment Blog Co. inquiry — ' + fields.get('package');
    const body = [
      'Name: ' + fields.get('name'),
      'Email: ' + fields.get('email'),
      'Community or company: ' + fields.get('community'),
      'Interested in: ' + fields.get('package'),
      '',
      fields.get('message')
    ].join('\n');

    const gmail = new URL('https://mail.google.com/mail/');
    gmail.search = new URLSearchParams({view: 'cm', fs: '1', to: recipient, su: subject, body});
    gmailLink.href = gmail.href;
    draftText.value = 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body;
    draftStatus.textContent = '';
    draft.hidden = false;
    document.querySelector('#draft-heading').focus();
  });

  document.querySelector('#draft-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      draftStatus.textContent = 'Draft copied.';
    } catch {
      draftText.focus();
      draftText.select();
      draftStatus.textContent = 'Draft selected. Use your device’s Copy command.';
    }
  });

  form.querySelector('button[type="submit"]').disabled = false;
}
