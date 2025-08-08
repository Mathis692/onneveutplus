// Récupérations DOM
const layoutThumbnails = document.getElementById('layoutThumbnails');
const textInputsDiv = document.getElementById('textInputs');
const imageInputsDiv = document.getElementById('imageInputs');
const exportBtn = document.getElementById('exportBtn');
const depthSlider = document.getElementById('perspectiveDepth');
const formatSelect = document.getElementById('formatSelect');

let selectedLayoutIndex = 0;
let texts = [];
let images = [];

formatSelect.addEventListener('change', e => {
  setCanvasFormat(e.target.value);
});

depthSlider.addEventListener('input', () => {
  perspectiveDepth = parseFloat(depthSlider.value);
  drawLayout(layoutsData[selectedLayoutIndex], texts, images);
});

// Génération des vignettes layouts
function generateLayoutThumbnails() {
  layoutThumbnails.innerHTML = '';

  layoutsData.forEach((layout, idx) => {
    const thumb = document.createElement('div');
    thumb.classList.add('layout-thumb');
    thumb.dataset.idx = idx;

    const title = document.createElement('div');
    title.classList.add('layout-title');
    title.textContent = layout.name;
    thumb.appendChild(title);

    const preview = document.createElement('div');
    preview.classList.add('layout-preview');

    layout.blocks.forEach((block, i) => {
      const blockDiv = document.createElement('div');
      blockDiv.classList.add('block');
      blockDiv.style.height = `${block.height * 100}%`;
      blockDiv.style.background = block.bgColor || (i % 2 === 0 ? '#ff5f00' : '#1d1d1b');
      preview.appendChild(blockDiv);
    });

    thumb.appendChild(preview);

    thumb.addEventListener('click', () => {
      document.querySelectorAll('.layout-thumb.selected').forEach(el => el.classList.remove('selected'));
      thumb.classList.add('selected');
      selectedLayoutIndex = idx;
      updateInputs();
    });

    layoutThumbnails.appendChild(thumb);
  });

  // Sélection par défaut
  const first = layoutThumbnails.querySelector('.layout-thumb');
  if (first) first.classList.add('selected');
}

// Génération des inputs textes et images selon layout sélectionné
function updateInputs() {
  textInputsDiv.innerHTML = '';
  imageInputsDiv.innerHTML = '';
  const layout = layoutsData[selectedLayoutIndex];
  texts = Array(layout.blocks.length).fill('');
  images = Array(layout.blocks.length).fill(null);

  layout.blocks.forEach((block, i) => {
    // Input texte
    const tInput = document.createElement('input');
    tInput.type = 'text';
    tInput.placeholder = `Texte bloc ${i + 1}`;
    tInput.addEventListener('input', e => {
      texts[i] = e.target.value;
      drawLayout(layout, texts, images);
    });
    textInputsDiv.appendChild(tInput);

    // Select perspective/déformation
    const selectPersp = document.createElement('select');
    [
      { value: 'none', label: 'Normal 36px' },
      { value: 'haut', label: 'Déformé + perspective haut' },
      { value: 'bas', label: 'Déformé + perspective bas' },
      { value: 'deforme', label: 'Déformé sans perspective' }
    ].forEach(opt => {
      const option = document.createElement('option');
      option.value = opt.value;
      option.textContent = opt.label;
      selectPersp.appendChild(option);
    });

    selectPersp.value = block.perspective || 'none';

    selectPersp.addEventListener('change', e => {
      const val = e.target.value;
      if (val === 'none') layout.blocks[i].perspective = null;
      else if (val === 'deforme') layout.blocks[i].perspective = 'deforme';
      else layout.blocks[i].perspective = val;
      drawLayout(layout, texts, images);
    });

    textInputsDiv.appendChild(selectPersp);

    // Input image si autorisé
    if (layout.allowImages) {
      const imgInput = document.createElement('input');
      imgInput.type = 'file';
      imgInput.accept = 'image/*';
      imgInput.addEventListener('change', e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = ev => {
          const img = new Image();
          img.onload = () => {
            images[i] = img;
            drawLayout(layout, texts, images);
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
      imageInputsDiv.appendChild(imgInput);
    }
  });

  drawLayout(layout, texts, images);
}

// Export image
exportBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'export.jpeg';
  link.href = canvas.toDataURL('image/jpeg', 1.0);
  link.click();
});

// Initialisation
generateLayoutThumbnails();
updateInputs();
