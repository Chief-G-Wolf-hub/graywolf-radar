const download = document.querySelector('#download');
const downloadStatus = document.querySelector('#download-status');
if (download && downloadStatus) {
  downloadStatus.textContent = 'Checking download availability…';
  fetch(download.href, { method: 'HEAD', cache: 'no-store' })
    .then((response) => {
      if (response.ok) {
        download.hidden = false;
        downloadStatus.textContent = 'Download available';
        downloadStatus.hidden = false;
        downloadStatus.className = 'sr-only';
      } else if (response.status === 404) {
        downloadStatus.textContent = 'Coming soon';
      } else {
        throw new Error('Download availability check failed');
      }
    })
    .catch(() => {
      download.hidden = true;
      downloadStatus.hidden = false;
      downloadStatus.className = 'button disabled';
      downloadStatus.textContent = 'Unable to check download. Reload to retry.';
    });
}

const plans = document.querySelector('#plans');
if (plans) {
  plans.textContent = 'Loading plans…';
  fetch('plans.json')
    .then((response) => {
      if (!response.ok) throw new Error('Plans unavailable');
      return response.json();
    })
    .then((items) => {
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('No plans available');
      }
      const cards = items.map((item, index) => {
        if (!item || typeof item.name !== 'string' || !item.name.trim() ||
            typeof item.description !== 'string') {
          throw new Error('Invalid plan');
        }
        const card = document.createElement('article');
        card.className = 'card plan-card';
        const number = document.createElement('span');
        number.className = 'card-number';
        number.textContent = `0${index + 1} / OPTION`;
        const name = document.createElement('h2');
        name.textContent = item.name.trim();
        const description = document.createElement('p');
        description.textContent = item.description;
        const price = document.createElement('strong');
        price.className = 'plan-price';
        const priceText = typeof item.price === 'string' ? item.price.trim() :
          (typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
            ? String(item.price) : '');
        price.textContent = priceText || 'Contact us';
        card.append(number, name, description, price);

        let checkoutUrl = null;
        if (priceText && typeof item.paymentLink === 'string' && item.paymentLink.trim()) {
          try {
            const url = new URL(item.paymentLink);
            if (url.protocol === 'https:' && !url.username && !url.password) {
              checkoutUrl = url.href;
            }
          } catch {
            // Keep the contact fallback for incomplete or invalid payment details.
          }
        }
        if (checkoutUrl) {
          const link = document.createElement('a');
          link.className = 'text-link';
          link.href = checkoutUrl;
          link.textContent = 'Get started →';
          link.setAttribute('aria-label', `Get started: ${name.textContent}`);
          card.append(link);
        } else if (priceText) {
          const contact = document.createElement('span');
          contact.className = 'text-link';
          contact.textContent = 'Contact us';
          card.append(contact);
        }
        return card;
      });
      plans.replaceChildren(...cards);
    })
    .catch(() => {
      plans.textContent = 'Plans are currently unavailable. Please reload to retry.';
    });
}
