// Line 1: Select sidebar items and the target <main> container
const navItems = document.querySelectorAll('.dashboard-element');
const contentArea = document.getElementById('content-area');

// Line 2: Define an asynchronous function to fetch and inject an HTML file
async function loadPage(filePath) {
  // Line 3: Request the external HTML file from the server
  const response = await fetch(filePath);

  // Line 4: Extract the raw HTML string from the HTTP response
  const htmlString = await response.text();

  // Line 5: Replace the inside of <main> with the fetched HTML
  contentArea.innerHTML = htmlString;
}

// Line 6: Attach click listeners to each sidebar button
navItems.forEach((clickedItem) => {
  clickedItem.addEventListener('click', () => {
    navItems.forEach((item) => item.classList.remove('active'));
    clickedItem.classList.add('active');

    // Line 7: Read the file path from 'data-file' and load it
    const fileToLoad = clickedItem.dataset.file;
    loadPage(fileToLoad);
  });
});

// Line 8: Automatically load the Home page when the site first opens
loadPage('pages/home.html');