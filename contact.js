const form = document.querySelector('#inquiry');
const packageField = form.elements.namedItem('package');
const requestedPackage = new URLSearchParams(location.search).get('package');
if ([...packageField.options].some((option) => option.value === requestedPackage)) {
  packageField.value = requestedPackage;
}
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
  ].join('\r\n');
  location.href = 'mailto:apartmentblogco@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
form.querySelector('button').disabled = false;
