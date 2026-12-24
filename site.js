const download = document.querySelector('#download');
if (download) {
  fetch(download.href, { method: 'HEAD' })
    .then((response) => {
      if (response.ok) {
        download.hidden = false;
        document.querySelector('#download-status').hidden = true;
      }
    })
    .catch(() => {});
}

const plans = document.querySelector('#plans');
if (plans) {
  fetch('plans.json')
    .then((response) => {
      if (!response.ok) throw new Error('Plans unavailable');
      return response.json();
    })
    .then((items) => {
      plans.replaceChildren();
      items.forEach((item, index) => {
        const card = document.createElement('article');
        card.className = 'card plan-card';
        const number = document.createElement('span');
        number.className = 'card-number';
        number.textContent = `0${index + 1} / OPTION`;
        const name = document.createElement('h2');
        name.textContent = item.name;
        const description = document.createElement('p');
        description.textContent = item.description;
        const price = document.createElement('strong');
        price.className = 'plan-price';
        price.textContent = item.price || 'Contact us';
        const contact = document.createElement('span');
        contact.className = 'text-link';
        contact.textContent = 'Contact us';
        card.append(number, name, description, price);
        if (item.paymentLink) {
          try {
            const url = new URL(item.paymentLink);
            if (url.protocol === 'https:') {
              const link = document.createElement('a');
              link.className = 'text-link';
              link.href = url.href;
              link.textContent = 'Get started →';
              card.append(link);
            } else if (item.price) {
              card.append(contact);
            }
          } catch {
            if (item.price) card.append(contact);
          }
        } else if (item.price) {
          card.append(contact);
        }
        plans.append(card);
      });
    })
    .catch(() => {
      plans.textContent = 'Plans are currently unavailable. Please check back later.';
    });
}
