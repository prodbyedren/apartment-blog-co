const form = document.querySelector('#inquiry');
const packageField = form.elements.namedItem('package');
const requestedPackage = new URLSearchParams(location.search).get('package');
if ([...packageField.options].some((option) => option.value === requestedPackage)) {
  packageField.value = requestedPackage;
}

if (!form.hasAttribute('action')) enableEmailDraft();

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
