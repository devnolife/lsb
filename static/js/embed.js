// Secure Document Embedding - Integrated Workflow Handler
let progressInterval = null;
let timerInterval = null;

document.addEventListener('DOMContentLoaded', function () {
  // Initialize network monitoring
  initNetworkMonitoring();

  // Initialize the integrated embed form
  initializeEmbedForm();

  // Initialize security options
  initSecurityOptions();

  // Initialize QR input mode handling
  initQRInputMode();

  // Initialize real-time QR preview
  initQRPreview();

  // Initialize results tabs
  initializeResultsTabs();

  // Initialize accordion
  initializeAccordion();

  // Initialize collapsible sections and auto-compact layout for the left column
  setupCollapsibleFormSections();
  applyAutoCompactLayout();
  window.addEventListener('resize', debounce(applyAutoCompactLayout, 150));

  // Defensive: ensure button state is normal on load
  const submitBtn = document.querySelector('#embedForm button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = false;
  }
});

function initializeEmbedForm() {
  const form = document.getElementById('embedForm');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    await handleIntegratedEmbedding(this);
  });

  // Initialize document file handling
  initDocumentFileHandling();

  // Initialize form validation
  initFormValidation();
}

function initFormValidation() {
  const embedButton = document.getElementById('embedButton');

  function validateForm() {
    const documentFile = document.getElementById('documentFile').files[0];
    const qrInputMode = document.querySelector('input[name="qrInputMode"]:checked');
    let qrValid = false;

    if (qrInputMode) {
      if (qrInputMode.value === 'text') {
        const qrData = document.getElementById('qrData').value.trim();
        qrValid = qrData.length > 0;
      } else {
        const qrFile = document.getElementById('qrFile').files[0];
        qrValid = !!qrFile;
      }
    }

    const isValid = !!documentFile && qrValid;

    if (embedButton) {
      embedButton.disabled = !isValid;
    }

    // Update summary checklist
    updateSummaryChecklist(documentFile, qrValid);

    return isValid;
  }

  // Add event listeners for form validation
  const documentFileInput = document.getElementById('documentFile');
  const qrDataInput = document.getElementById('qrData');
  const qrFileInput = document.getElementById('qrFile');
  const qrModeInputs = document.querySelectorAll('input[name="qrInputMode"]');

  if (documentFileInput) {
    documentFileInput.addEventListener('change', validateForm);
  }
  if (qrDataInput) {
    qrDataInput.addEventListener('input', validateForm);
  }
  if (qrFileInput) {
    qrFileInput.addEventListener('change', validateForm);
  }
  qrModeInputs.forEach(input => {
    input.addEventListener('change', validateForm);
  });

  // Initial validation
  validateForm();
}

function updateSummaryChecklist(documentFile, qrValid) {
  const summaryDocument = document.getElementById('summaryDocument');
  const summaryQR = document.getElementById('summaryQR');

  if (summaryDocument) {
    const icon = summaryDocument.querySelector('i');
    const text = summaryDocument.querySelector('span');

    if (documentFile) {
      icon.className = 'fas fa-check-circle text-success';
      text.textContent = `Dokumen: ${documentFile.name}`;
    } else {
      icon.className = 'fas fa-times-circle text-danger';
      text.textContent = 'Dokumen belum dipilih';
    }
  }

  if (summaryQR) {
    const icon = summaryQR.querySelector('i');
    const text = summaryQR.querySelector('span');

    if (qrValid) {
      icon.className = 'fas fa-check-circle text-success';
      text.textContent = 'QR Code telah dikonfigurasi';
    } else {
      icon.className = 'fas fa-times-circle text-danger';
      text.textContent = 'QR Code belum dikonfigurasi';
    }
  }
}

function initDocumentFileHandling() {
  const documentFileInput = document.getElementById('documentFile');
  if (!documentFileInput) return;

  documentFileInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (file) {
      showDocumentPreview(file);
      // Simulate document analysis for image detection
      analyzeDocumentForImages(file);
    } else {
      hideDocumentPreview();
    }
  });
}

// Debounce helper to limit rapid calls
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Collapsible form sections to keep the left column tidy
function setupCollapsibleFormSections() {
  const form = document.getElementById('embedForm');
  if (!form) return;

  // Select all form sections
  const sections = form.querySelectorAll('.form-section');
  sections.forEach((section, index) => {
    const header = section.querySelector('h4');
    if (!header) return;

    // Create a body wrapper for all content except header if not exists
    if (!section.querySelector('.section-body')) {
      const body = document.createElement('div');
      body.className = 'section-body';
      // Move all siblings after header into body
      const nodesToMove = [];
      let sibling = header.nextSibling;
      while (sibling) {
        const next = sibling.nextSibling;
        nodesToMove.push(sibling);
        sibling = next;
      }
      nodesToMove.forEach(node => body.appendChild(node));
      section.appendChild(body);
    }

    // Add a toggle affordance to the header
    if (!header.querySelector('.section-toggle')) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'section-toggle';
      toggle.setAttribute('aria-expanded', 'true');
      toggle.innerHTML = '<i class="fas fa-chevron-up"></i>';
      header.appendChild(toggle);

      header.style.cursor = 'pointer';

      const toggleSection = () => {
        const isCollapsed = section.classList.toggle('collapsed');
        const btn = header.querySelector('.section-toggle');
        if (btn) btn.setAttribute('aria-expanded', String(!isCollapsed));
        const icon = btn?.querySelector('i');
        if (icon) icon.className = `fas ${isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}`;
      };

      header.addEventListener('click', (e) => {
        // Avoid double trigger if clicking the button itself
        if (e.target.closest('.section-toggle')) {
          e.stopPropagation();
        }
        toggleSection();
      });
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isCollapsed = section.classList.toggle('collapsed');
        toggle.setAttribute('aria-expanded', String(!isCollapsed));
        const icon = toggle.querySelector('i');
        if (icon) icon.className = `fas ${isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}`;
      });
    }

    // Default: keep the first section expanded, others collapsed initially for cleaner look
    if (index > 0) {
      section.classList.add('collapsed');
      const btn = section.querySelector('.section-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      const icon = section.querySelector('.section-toggle i');
      if (icon) icon.className = 'fas fa-chevron-down';
    }
  });
}

// Auto-compact layout based on viewport width to keep layout neat at 100% zoom
function applyAutoCompactLayout() {
  // Threshold chosen to handle common 100% zoom widths that break wrapping
  const compactThreshold = 1500; // px
  const isCompact = window.innerWidth < compactThreshold;

  const form = document.getElementById('embedForm');
  if (!form) return;

  const sections = form.querySelectorAll('.form-section');
  sections.forEach((section, index) => {
    // Always keep first section (upload) expanded for usability
    if (index === 0) return;
    const btn = section.querySelector('.section-toggle');
    if (isCompact) {
      section.classList.add('collapsed');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      const icon = section.querySelector('.section-toggle i');
      if (icon) icon.className = 'fas fa-chevron-down';
    } else {
      // Keep previous manual state if user toggled; do not forcibly expand all
      // No action needed here to avoid jarring UI
    }
  });
}

function showDocumentPreview(file) {
  const preview = document.getElementById('documentPreview');
  const filename = document.getElementById('previewFilename');
  const size = document.getElementById('previewSize');

  if (!preview || !filename || !size) return;

  // Format file size
  const fileSize = formatFileSize(file.size);

  // Update preview information
  filename.textContent = file.name;
  size.textContent = fileSize;

  // Show preview
  preview.style.display = 'block';
}

function hideDocumentPreview() {
  const preview = document.getElementById('documentPreview');
  if (preview) {
    preview.style.display = 'none';
  }
  hideAllStatusIndicators();
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function analyzeDocumentForImages(file) {
  showStatusIndicator('checking');

  try {
    const formData = new FormData();
    formData.append('documentFile', file);

    const response = await fetch('/analyze_document', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    if (result.success && result.image_count > 0) {
      showStatusIndicator('has-images', result.image_count);
    } else if (result.success) {
      showStatusIndicator('no-images');
    } else {
      showStatusIndicator('error', 0, result.message || 'Analysis failed');
    }
  } catch (error) {
    console.error('Error analyzing document:', error);
    showStatusIndicator('error', 0, error.message);
  }
}

function showStatusIndicator(type, imageCount = 0, errorMessage = '') {
  hideAllStatusIndicators();

  const statusMap = {
    'checking': 'statusChecking',
    'has-images': 'statusHasImages',
    'no-images': 'statusNoImages',
    'error': 'statusError'
  };

  const elementId = statusMap[type];
  const element = document.getElementById(elementId);

  if (!element) return;

  if (type === 'has-images' && imageCount > 0) {
    const countElement = document.getElementById('imageCount');
    if (countElement) {
      countElement.textContent = imageCount;
    }

    // Update modern status indicator for document
    updateModernStatusItem('statusDocument', 'completed', 'Dokumen siap', `${imageCount} gambar ditemukan`);
  }

  if (type === 'no-images') {
    // Update modern status indicator for document
    updateModernStatusItem('statusDocument', 'error', 'Tidak ada gambar', 'Dokumen tidak mengandung gambar');
  }

  if (type === 'error' && errorMessage) {
    const errorDesc = document.getElementById('errorDescription');
    if (errorDesc) {
      errorDesc.textContent = errorMessage;
    }

    // Update modern status indicator for document
    updateModernStatusItem('statusDocument', 'error', 'Error analisis', errorMessage);
  }

  element.style.display = 'flex';
}

function hideAllStatusIndicators() {
  const indicators = ['statusChecking', 'statusHasImages', 'statusNoImages', 'statusError'];
  indicators.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.style.display = 'none';
    }
  });
}

// Global functions for button actions
function showImageRequirements() {
  // Scroll to requirements section
  const requirements = document.querySelector('.document-requirements');
  if (requirements) {
    requirements.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Add a highlight effect
    requirements.style.transform = 'scale(1.02)';
    requirements.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.3)';

    setTimeout(() => {
      requirements.style.transform = '';
      requirements.style.boxShadow = '';
    }, 2000);
  }
}

function retryDocumentAnalysis() {
  const fileInput = document.getElementById('documentFile');
  const file = fileInput?.files[0];

  if (file) {
    analyzeDocumentForImages(file);
  }
}

function initQRInputMode() {
  const radioButtons = document.querySelectorAll('input[name="qrInputMode"]');
  const qrTextSection = document.getElementById('qrTextSection');
  const qrFileSection = document.getElementById('qrFileSection');
  const qrPreviewSection = document.getElementById('qrPreviewSection');
  const securityValidation = document.getElementById('securityValidation');
  const embedButtonText = document.getElementById('embedButtonText');

  radioButtons.forEach(radio => {
    radio.addEventListener('change', function () {
      if (this.value === 'text') {
        qrTextSection.style.display = 'block';
        qrFileSection.style.display = 'none';
        qrPreviewSection.style.display = 'block';
        securityValidation.style.display = 'none';
        embedButtonText.textContent = 'Generate & Embed Secure QR';

        // Clear file input
        document.getElementById('qrFile').value = '';
      } else {
        qrTextSection.style.display = 'none';
        qrFileSection.style.display = 'block';
        qrPreviewSection.style.display = 'none';
        securityValidation.style.display = 'block';
        embedButtonText.textContent = 'Validate & Embed QR';

        // Clear text input
        document.getElementById('qrData').value = '';
        clearQRPreview();
      }
    });
  });
}

function initQRPreview() {
  const qrDataInput = document.getElementById('qrData');
  const charCount = document.getElementById('charCount');
  const capacityAnalysis = document.getElementById('capacityAnalysis');
  const qrFileInput = document.getElementById('qrFile');

  if (!qrDataInput || !charCount || !capacityAnalysis) return;

  let previewTimeout;

  qrDataInput.addEventListener('input', function () {
    const text = this.value;
    charCount.textContent = text.length;

    // Update capacity analysis
    updateCapacityAnalysis(text);

    // Update modern status indicator for QR
    if (text.trim()) {
      updateModernStatusItem('statusQR', 'completed', 'QR Code siap', 'Data QR telah dimasukkan');
    } else {
      updateModernStatusItem('statusQR', 'pending', 'Konfigurasi QR', 'Buat atau upload QR Code');
    }

    // Debounced QR preview generation
    clearTimeout(previewTimeout);
    if (text.trim()) {
      previewTimeout = setTimeout(() => {
        generateQRPreview(text);
      }, 500);
    } else {
      clearQRPreview();
    }
  });

  // Handle QR file upload
  if (qrFileInput) {
    qrFileInput.addEventListener('change', function () {
      const file = this.files[0];
      if (file) {
        updateModernStatusItem('statusQR', 'completed', 'QR Code siap', 'File QR telah diunggah');
      } else {
        updateModernStatusItem('statusQR', 'pending', 'Konfigurasi QR', 'Buat atau upload QR Code');
      }
    });
  }
}

function updateCapacityAnalysis(text) {
  const capacityAnalysis = document.getElementById('capacityAnalysis');

  if (!text) {
    capacityAnalysis.textContent = '';
    return;
  }

  let analysis = '';
  if (text.length < 50) {
    analysis = '• Low density QR code';
  } else if (text.length < 200) {
    analysis = '• Medium density QR code';
  } else if (text.length < 500) {
    analysis = '• High density QR code';
  } else {
    analysis = '• Very high density - may affect readability';
  }

  capacityAnalysis.textContent = analysis;
}

async function generateQRPreview(text) {
  const qrPreview = document.getElementById('qrPreview');

  try {
    // Show loading state
    qrPreview.innerHTML = '<div class="qr-loading"><i class="fas fa-spinner fa-spin"></i><span>Generating preview...</span></div>';

    // Make request to generate QR preview
    const response = await fetch('/generate_qr_preview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: text })
    });

    const result = await response.json();

    if (result.success) {
      // Display QR image
      qrPreview.innerHTML = `<img src="${result.qr_url}" alt="QR Preview">`;

      // Update QR info
      document.getElementById('qrVersion').textContent = result.analysis?.version || '-';
      document.getElementById('qrSize').textContent = result.analysis?.size || '-';
      document.getElementById('qrErrorCorrection').textContent = result.analysis?.error_correction || '-';
    } else {
      qrPreview.innerHTML = '<div class="qr-error"><i class="fas fa-exclamation-triangle"></i><span>Preview failed</span></div>';
    }
  } catch (error) {
    console.error('QR preview error:', error);
    qrPreview.innerHTML = '<div class="qr-error"><i class="fas fa-exclamation-triangle"></i><span>Preview unavailable</span></div>';
  }
}

function clearQRPreview() {
  const qrPreview = document.getElementById('qrPreview');
  qrPreview.innerHTML = '<i class="fas fa-qrcode"></i><span>QR preview will appear here</span>';

  // Reset QR info
  document.getElementById('qrVersion').textContent = '-';
  document.getElementById('qrSize').textContent = '-';
  document.getElementById('qrErrorCorrection').textContent = '-';
}

function initSecurityOptions() {
  const securityToggle = document.getElementById('enableSecurity');
  const securityConfig = document.getElementById('securityConfig');
  const securityTitle = document.getElementById('securityTitle');
  const securitySubtitle = document.getElementById('securitySubtitle');
  const securityIcon = document.getElementById('securityIcon');

  if (!securityToggle || !securityConfig || !securityTitle || !securitySubtitle || !securityIcon) return;

  securityToggle.addEventListener('change', function () {
    if (this.checked) {
      securityConfig.style.display = 'block';
      securityTitle.textContent = 'Security Level: High';
      securitySubtitle.textContent = 'QR will be cryptographically bound to document';
      securityIcon.innerHTML = '<i class="fas fa-shield-alt"></i>';
    } else {
      securityConfig.style.display = 'none';
      securityTitle.textContent = 'Security Level: None';
      securitySubtitle.textContent = 'Standard QR code without binding';
      securityIcon.innerHTML = '<i class="fas fa-qrcode"></i>';
    }
  });

  // Expiry time change handler
  const expirySelect = document.getElementById('expiryHours');
  expirySelect.addEventListener('change', function () {
    updateSecurityStatus(this.value);
  });
}

function updateSecurityStatus(expiryHours) {
  const securitySubtitle = document.getElementById('securitySubtitle');
  const hours = parseInt(expiryHours);

  let timeText;
  if (hours === 1) {
    timeText = '1 hour';
  } else if (hours < 24) {
    timeText = `${hours} hours`;
  } else if (hours === 24) {
    timeText = '1 day';
  } else if (hours < 168) {
    timeText = `${Math.round(hours / 24)} days`;
  } else {
    timeText = '1 week';
  }

  securitySubtitle.textContent = `QR binding expires in ${timeText}`;
}

// Separate function to make embed request with proper error handling
async function makeEmbedRequest(formData) {
  let response;
  try {
    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minutes timeout
    const fetchPromise = fetch('/embed_document_secure', {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    updateProgressStep(3, 'Processing document...');
    response = await fetchPromise;

    clearTimeout(timeoutId);

    // Check if response is ok
    if (!response.ok) {
      let errorMessage = `Server error: ${response.status} ${response.statusText}`;

      // Try to get more detailed error from response
      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (jsonError) {
        // If can't parse JSON, use status text
        console.warn('Could not parse error response as JSON:', jsonError);
      }

      throw new Error(errorMessage);
    }

  } catch (fetchError) {
    if (fetchError.name === 'AbortError') {
      throw new Error('Request timeout - Please try again with a smaller file or check your internet connection');
    } else if (fetchError.message.includes('Failed to fetch') || fetchError.message.includes('NetworkError')) {
      throw new Error('Network error - Please check your internet connection and try again');
    } else {
      throw fetchError; // Re-throw other errors
    }
  }

  let result;
  try {
    result = await response.json();
  } catch (jsonError) {
    console.error('Failed to parse response as JSON:', jsonError);
    throw new Error('Invalid response from server - please try again');
  }

  return result;
}

async function handleIntegratedEmbedding(form) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;

  // Start timing
  const startTime = Date.now();

  // Update button state
  submitBtn.innerHTML = '<span class="loading"></span> Processing...';
  submitBtn.disabled = true;

  // Show progress container
  showProgressContainer();
  hideResults();

  // Clear any previous alerts
  clearAlert();

  // Update modern process status
  updateModernStatusItem('statusProcess', 'active', 'Memproses', 'Embedding watermark dimulai...');

  try {
    // Validate form
    const validation = validateEmbedForm(form);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    // Prepare form data
    const formData = new FormData(form);
    const processId = self.crypto?.randomUUID ? self.crypto.randomUUID() : Date.now().toString();
    formData.append('processId', processId);

    // Set progress to step 1
    updateProgressStep(1, 'Preparing request...');

    // Get input mode and prepare data accordingly
    const qrInputMode = document.querySelector('input[name="qrInputMode"]:checked').value;

    if (qrInputMode === 'text') {
      const qrData = document.getElementById('qrData').value.trim();
      if (!qrData) {
        throw new Error('Please enter QR code data');
      }
    } else {
      const qrFile = document.getElementById('qrFile').files[0];
      if (!qrFile) {
        throw new Error('Please select a QR code file');
      }
    }

    // Update progress to step 2
    updateProgressStep(2, 'Generating QR code...');

    // Start polling for progress
    startProgressPolling(processId);

    // Make request to integrated endpoint with retry mechanism
    const maxRetries = 2;
    let result = null;

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        // Update progress message to show retry attempt
        if (attempt > 1) {
          updateProgressStep(2, `Mencoba ulang... (${attempt - 1}/${maxRetries})`);
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

        result = await makeEmbedRequest(formData);
        break; // Success, exit retry loop

      } catch (requestError) {
        console.log(`Attempt ${attempt} failed:`, requestError.message);

        // If this is the last attempt, throw the error
        if (attempt === maxRetries + 1) {
          throw requestError;
        }

        // For network errors, wait longer before retry
        if (requestError.message.includes('Network error') ||
          requestError.message.includes('timeout')) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }
    }

    if (result && result.success) {
      // Update progress to completion
      updateProgressStep(4, 'Complete!');

      // Update modern process status
      updateModernStatusItem('statusProcess', 'completed', 'Proses Selesai', 'Watermark berhasil disematkan');

      // Calculate and display processing time
      const endTime = Date.now();
      const processingTimeSeconds = Math.round((endTime - startTime) / 1000);
      const minutes = Math.floor(processingTimeSeconds / 60);
      const seconds = processingTimeSeconds % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;

      const processingTimeElement = document.getElementById('processingTime');
      if (processingTimeElement) {
        const timeSpan = processingTimeElement.querySelector('span');
        if (timeSpan) {
          timeSpan.textContent = timeString;
        }
      }

      await displayIntegratedResults(result);
      showAlert('Document Berhasil', 'success');

      // Ensure loading states are cleared and button restored
      stopProgressPolling();
      hideProgressContainer();
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    } else if (result && result.security_error) {
      // Handle specific error types
      await handleSecurityError(result);
    } else {
      // Generic failure (including falsy result)
      throw new Error((result && result.message) || 'Embedding process failed');
    }

  } catch (error) {
    console.error('Embedding error:', error);
    showAlert(error.message || 'An error occurred during processing', 'error');
    hideProgressContainer();

    // Reset button
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    stopProgressPolling();
  }
}

function validateEmbedForm(form) {
  const documentFile = document.getElementById('documentFile').files[0];
  if (!documentFile) {
    return { valid: false, message: 'Please select a document file' };
  }

  const qrInputMode = document.querySelector('input[name="qrInputMode"]:checked').value;

  if (qrInputMode === 'text') {
    const qrData = document.getElementById('qrData').value.trim();
    if (!qrData) {
      return { valid: false, message: 'Please enter QR code data' };
    }
  } else {
    const qrFile = document.getElementById('qrFile').files[0];
    if (!qrFile) {
      return { valid: false, message: 'Please select a QR code file' };
    }
  }

  return { valid: true };
}

function showProgressContainer() {
  const progressContainer = document.getElementById('progressContainer');
  const progressCard = document.getElementById('progressCard');

  // Show both new and old progress containers for compatibility
  if (progressContainer) {
    progressContainer.style.display = 'block';
  }
  if (progressCard) {
    progressCard.style.display = 'block';
  }

  // Reset all steps
  const steps = document.querySelectorAll('.step');
  steps.forEach(step => {
    step.classList.remove('active', 'completed');
  });
}

function hideProgressContainer() {
  const progressContainer = document.getElementById('progressContainer');
  const progressCard = document.getElementById('progressCard');

  // Hide both new and old progress containers for compatibility
  if (progressContainer) {
    progressContainer.style.display = 'none';
  }
  if (progressCard) {
    progressCard.style.display = 'none';
  }
}

function updateProgressStep(stepNumber, message) {
  const progressText = document.getElementById('progressText');
  const progressLabel = document.getElementById('progressLabel');
  const steps = document.querySelectorAll('.step');

  // Update both old and new progress text elements
  if (progressText) {
    progressText.textContent = message;
  }
  if (progressLabel) {
    progressLabel.textContent = message;
  }

  // Update step indicators
  steps.forEach((step, index) => {
    const stepNum = index + 1;
    if (stepNum < stepNumber) {
      step.classList.add('completed');
      step.classList.remove('active');
    } else if (stepNum === stepNumber) {
      step.classList.add('active');
      step.classList.remove('completed');
    } else {
      step.classList.remove('active', 'completed');
    }
  });

  // Update progress bar (both old and new)
  const progressFill = document.querySelector('.progress-fill');
  const progressFillLarge = document.getElementById('mainProgressFill');
  const progressPercentage = document.getElementById('progressPercentage');
  const percentage = (stepNumber / 4) * 100;

  if (progressFill) {
    progressFill.style.width = `${percentage}%`;
  }
  if (progressFillLarge) {
    progressFillLarge.style.width = `${percentage}%`;
  }
  if (progressPercentage) {
    progressPercentage.textContent = `${Math.round(percentage)}%`;
  }
}

function startProgressPolling(processId) {
  const progressFill = document.querySelector('.progress-fill');
  const progressFillLarge = document.getElementById('mainProgressFill');
  const progressPercentage = document.getElementById('progressPercentage');
  const timeElapsed = document.getElementById('timeElapsed');

  // Reset both progress bars
  if (progressFill) {
    progressFill.style.width = '0%';
  }
  if (progressFillLarge) {
    progressFillLarge.style.width = '0%';
  }
  if (progressPercentage) {
    progressPercentage.textContent = '0%';
  }

  // Start timer for elapsed time
  const startTime = Date.now();
  timerInterval = setInterval(() => {
    if (timeElapsed) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      timeElapsed.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  }, 1000);

  progressInterval = setInterval(async () => {
    try {
      const res = await fetch(`/progress/${processId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && data.total > 0) {
        updateEmbedProgress(data.current, data.total);
        if (data.status === 'completed' || data.current >= data.total) {
          stopProgressPolling();
        }
      }
    } catch (err) {
      console.error('Progress polling error:', err);
    }
  }, 1000);
}

function stopProgressPolling() {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateEmbedProgress(current, total) {
  const progressFill = document.querySelector('.progress-fill');
  const progressFillLarge = document.getElementById('mainProgressFill');
  const progressPercentage = document.getElementById('progressPercentage');
  const progressText = document.getElementById('progressText');
  const progressLabel = document.getElementById('progressLabel');

  const percentage = Math.round((current / total) * 100);
  const message = `Menyematkan watermark (${current}/${total})`;

  // Update both progress bars
  if (progressFill) {
    progressFill.style.width = `${percentage}%`;
  }
  if (progressFillLarge) {
    progressFillLarge.style.width = `${percentage}%`;
  }
  if (progressPercentage) {
    progressPercentage.textContent = `${percentage}%`;
  }

  // Update both progress text elements
  if (progressText) {
    progressText.textContent = message;
  }
  if (progressLabel) {
    progressLabel.textContent = message;
  }
}

async function displayIntegratedResults(result) {
  const resultsPanel = document.getElementById('resultsPanel');
  const resultsSection = document.getElementById('resultsSection');

  // Show both new and old results containers for compatibility
  if (resultsPanel) {
    resultsPanel.style.display = 'block';
  }
  if (resultsSection) {
    resultsSection.style.display = 'block';
  }

  // Hide progress container
  hideProgressContainer();

  // Display document download
  displayDocumentDownload(result.document);

  // Display QR information
  displayQRInformation(result.qr);

  // Display security information if available
  if (result.security && result.security.security_level !== 'none') {
    displaySecurityInformation(result.security);
  }

  // Display quality metrics (prefer server-provided). If missing, compute from processed images.
  let metricsUsed = null;
  console.log('Quality metrics received:', result.quality_metrics);

  if (result.quality_metrics && (result.quality_metrics.mse !== null || result.quality_metrics.psnr !== null)) {
    metricsUsed = result.quality_metrics;
    console.log('Using server-provided metrics:', metricsUsed);
    displayQualityMetrics(metricsUsed);
  } else if (result.processed_images && result.processed_images.length > 0) {
    console.log('Deriving metrics from processed images');
    const derived = deriveQualityMetricsFromProcessed(result.processed_images);
    if (derived) {
      metricsUsed = derived;
      console.log('Using derived metrics:', metricsUsed);
      displayQualityMetrics(metricsUsed);
    }
  } else {
    console.log('No metrics available to display');
  }

  // Display processed images
  if (result.processed_images && result.processed_images.length > 0) {
    displayProcessedImages(result.processed_images, result.public_dir);
  }

  // Persist the full result for tab switching usage
  window.currentResultData = { ...result };
  if (metricsUsed) {
    window.currentResultData.quality_metrics = metricsUsed;
  }

  // Automatically focus the PSNR & MSE tab so users see metrics immediately
  const metricsTabBtn = document.querySelector('.results-tab-btn[data-tab="metrics"]');
  if (metricsTabBtn) metricsTabBtn.click();
}

function displayDocumentDownload(documentInfo) {
  const downloadSection = document.getElementById('embedDownload');
  downloadSection.innerHTML = `
        <div class="download-item">
            <div class="download-icon">
                <i class="fas fa-download"></i>
            </div>
            <div class="download-info">
                <div class="download-name">${documentInfo.filename}</div>
                <div class="download-type">${documentInfo.type.toUpperCase()} Document</div>
            </div>
            <a href="${documentInfo.download_url}" class="btn btn-download" download>
                <i class="fas fa-download"></i> Download
            </a>
        </div>
    `;
}

function displayQRInformation(qrInfo) {
  const qrResultInfo = document.getElementById('qrResultInfo');
  const qrGenerated = qrInfo.generated ? 'Dihasilkan dari teks' : 'File diunggah';
  const qrData = qrInfo.data || 'N/A';

  qrResultInfo.innerHTML = `
        <div class="qr-info-grid">
            <div class="qr-info-item">
                <span class="qr-info-label">Source</span>
                <span class="qr-info-value">${qrGenerated}</span>
            </div>
            <div class="qr-info-item">
                <span class="qr-info-label">Data</span>
                <span class="qr-info-value">${qrData.length > 100 ? qrData.substring(0, 100) + '…' : qrData}</span>
            </div>
            ${qrInfo.url ? `
            <div class="qr-info-item full-width">
                <span class="qr-info-label">Preview</span>
                <span class="qr-info-value">
                  <img src="${qrInfo.url}" alt="QR Preview" class="qr-result-image" />
                </span>
            </div>
            ` : ''}
        </div>
      `;
}

function displaySecurityInformation(securityInfo) {
  // Align with template IDs
  const securityCard = document.getElementById('securityCard');
  const securityResultInfo = document.getElementById('securityResultInfo');

  if (securityCard) {
    // Show the security overview card
    securityCard.style.display = 'flex';
  }

  if (!securityResultInfo) {
    return;
  }

  let securityContent = `
        <div class="security-status-display">
            <div class="security-level security-level-${securityInfo.security_level}">
                <i class="fas fa-shield-alt"></i>
                <span>Security Level: ${securityInfo.security_level.charAt(0).toUpperCase() + securityInfo.security_level.slice(1)}</span>
            </div>
    `;

  if (securityInfo.binding_id) {
    securityContent += `
            <div class="security-details">
                <div class="security-item">
                    <label>Binding ID:</label>
                    <span class="binding-id">${securityInfo.binding_id}</span>
                </div>
                <div class="security-item">
                    <label>Expires:</label>
                    <span>${new Date(securityInfo.expiry_time * 1000).toLocaleString()}</span>
                </div>
            </div>
        `;
  }

  securityContent += '</div>';
  securityResultInfo.innerHTML = securityContent;
}

function displayQualityMetrics(metrics) {
  const embedMetrics = document.getElementById('embedMetrics');

  if (!embedMetrics) {
    console.warn('embedMetrics container not found');
    return;
  }

  console.log('Displaying quality metrics:', metrics);

  if (metrics && (metrics.mse !== null && metrics.mse !== undefined) &&
    (metrics.psnr !== null && metrics.psnr !== undefined)) {

    let metricsHtml = `
      <div class="metrics-overview">
        <h4><i class="fas fa-chart-line"></i> Quality Metrics Overview</h4>
        <div class="metrics-summary-grid">
          <div class="metric-summary-item primary">
            <div class="metric-summary-label">Overall MSE</div>
            <div class="metric-summary-value">${Number(metrics.mse).toFixed(6)}</div>
            <div class="metric-summary-description">Lower is better</div>
          </div>
          <div class="metric-summary-item primary">
            <div class="metric-summary-label">Overall PSNR</div>
            <div class="metric-summary-value">${Number(metrics.psnr).toFixed(2)} dB</div>
            <div class="metric-summary-description">${getQualityRating(metrics.psnr)}</div>
          </div>
        </div>
      </div>
    `;

    // Check if detailed metrics are available
    if (metrics.individual_image_metrics && metrics.individual_image_metrics.length > 0) {
      metricsHtml += `
        <div class="detailed-metrics-section">
          <h4><i class="fas fa-microscope"></i> Detailed Analysis per Image</h4>
          <div class="metrics-accordion">
      `;

      metrics.individual_image_metrics.forEach((imageMetric, index) => {
        const isExpanded = index === 0 ? 'expanded' : '';
        metricsHtml += `
          <div class="metric-accordion-item ${isExpanded}">
            <div class="metric-accordion-header" onclick="toggleMetricAccordion(this)">
              <h5><i class="fas fa-image"></i> Image ${imageMetric.image_index}</h5>
              <div class="metric-quick-stats">
                <span class="quick-stat">MSE: ${imageMetric.mse.total.toFixed(6)}</span>
                <span class="quick-stat">PSNR: ${imageMetric.psnr.total.toFixed(2)} dB</span>
                <span class="quality-badge ${getQualityClass(imageMetric.psnr.total)}">${imageMetric.quality_assessment?.rating || getQualityRating(imageMetric.psnr.total)}</span>
              </div>
              <i class="fas fa-chevron-down accordion-icon"></i>
            </div>
            <div class="metric-accordion-content">
              <div class="detailed-metric-grid">
                <div class="metric-channel-analysis">
                  <h6><i class="fas fa-palette"></i> Per-Channel Analysis</h6>
                  <div class="channel-metrics-grid">
                    <div class="channel-metric red-channel">
                      <div class="channel-header">
                        <span class="channel-color"></span>
                        <span class="channel-name">Red Channel</span>
                      </div>
                      <div class="channel-stats">
                        <span>MSE: ${imageMetric.mse.per_channel.red.toFixed(6)}</span>
                        <span>PSNR: ${imageMetric.psnr.per_channel.red.toFixed(2)} dB</span>
                        <span>Changes: ${imageMetric.pixel_analysis?.red_channel?.changed_pixels || 0} pixels</span>
                      </div>
                    </div>
                    <div class="channel-metric green-channel">
                      <div class="channel-header">
                        <span class="channel-color"></span>
                        <span class="channel-name">Green Channel</span>
                      </div>
                      <div class="channel-stats">
                        <span>MSE: ${imageMetric.mse.per_channel.green.toFixed(6)}</span>
                        <span>PSNR: ${imageMetric.psnr.per_channel.green.toFixed(2)} dB</span>
                        <span>Changes: ${imageMetric.pixel_analysis?.green_channel?.changed_pixels || 0} pixels</span>
                      </div>
                    </div>
                    <div class="channel-metric blue-channel">
                      <div class="channel-header">
                        <span class="channel-color"></span>
                        <span class="channel-name">Blue Channel (LSB)</span>
                      </div>
                      <div class="channel-stats">
                        <span>MSE: ${imageMetric.mse.per_channel.blue.toFixed(6)}</span>
                        <span>PSNR: ${imageMetric.psnr.per_channel.blue.toFixed(2)} dB</span>
                        <span>Changes: ${imageMetric.pixel_analysis?.blue_channel?.changed_pixels || 0} pixels</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="embedding-analysis-section">
                  <h6><i class="fas fa-cog"></i> LSB Embedding Analysis</h6>
                  <div class="embedding-stats-grid">
                    <div class="embedding-stat">
                      <span class="stat-label">Total Modifications:</span>
                      <span class="stat-value">${imageMetric.embedding_analysis?.efficiency?.total_modifications || 0}</span>
                    </div>
                    <div class="embedding-stat">
                      <span class="stat-label">LSB Modifications:</span>
                      <span class="stat-value">${imageMetric.embedding_analysis?.efficiency?.lsb_modifications || 0}</span>
                    </div>
                    <div class="embedding-stat">
                      <span class="stat-label">Efficiency:</span>
                      <span class="stat-value">${imageMetric.embedding_analysis?.efficiency?.efficiency_percentage || 0}%</span>
                    </div>
                    <div class="embedding-stat">
                      <span class="stat-label">Capacity Usage:</span>
                      <span class="stat-value">${imageMetric.embedding_analysis?.efficiency?.capacity_usage || 0}%</span>
                    </div>
                  </div>
                </div>
                
                <div class="image-info-section">
                  <h6><i class="fas fa-info-circle"></i> Image Information</h6>
                  <div class="image-info-grid">
                    <div class="info-item">
                      <span class="info-label">Dimensions:</span>
                      <span class="info-value">${imageMetric.image_info?.width || 0} × ${imageMetric.image_info?.height || 0} pixels</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Total Pixels:</span>
                      <span class="info-value">${(imageMetric.image_info?.total_pixels || 0).toLocaleString()}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Quality Rating:</span>
                      <span class="info-value quality-rating ${getQualityClass(imageMetric.psnr.total)}">${imageMetric.quality_assessment?.rating || getQualityRating(imageMetric.psnr.total)}</span>
                    </div>
                    <div class="info-item full-width">
                      <span class="info-label">Visual Impact:</span>
                      <span class="info-value">${imageMetric.quality_assessment?.visual_impact || 'Not available'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      });

      metricsHtml += `
          </div>
        </div>
      `;
    }

    // Add formulas section
    metricsHtml += `
      <div class="metrics-formulas-section">
        <h4><i class="fas fa-calculator"></i> Calculation Formulas</h4>
        <div class="formulas-grid">
          <div class="formula-item">
            <h6>Mean Squared Error (MSE)</h6>
            <div class="formula-math">MSE = (1/N) × Σ(Original - Watermarked)²</div>
            <div class="formula-description">
              Measures average squared differences between original and watermarked pixels. 
              Lower values indicate better quality preservation.
            </div>
          </div>
          <div class="formula-item">
            <h6>Peak Signal-to-Noise Ratio (PSNR)</h6>
            <div class="formula-math">PSNR = 20 × log₁₀(255²/MSE)</div>
            <div class="formula-description">
              Measures quality relative to maximum possible signal power. 
              Higher values indicate better quality (typically > 30 dB is good).
            </div>
          </div>
        </div>
      </div>
    `;

    embedMetrics.innerHTML = metricsHtml;
  } else {
    embedMetrics.innerHTML = '<p>Quality metrics not available</p>';
  }
}

// Derive aggregate quality metrics from processed images list if backend didn't send aggregate.
function deriveQualityMetricsFromProcessed(processedImages) {
  try {
    const individual = [];
    let sumMse = 0;
    let sumPsnr = 0;
    let count = 0;

    processedImages.forEach((img, idx) => {
      const mse = img.metrics?.mse;
      const psnr = img.metrics?.psnr;
      if (typeof mse === 'number' && typeof psnr === 'number') {
        count += 1;
        sumMse += mse;
        sumPsnr += psnr;
        individual.push({ image_index: idx + 1, mse: { total: mse }, psnr: { total: psnr } });
      }
    });

    if (count === 0) return null;

    return {
      mse: (sumMse / count).toFixed(6),
      psnr: (sumPsnr / count).toFixed(2),
      individual_image_metrics: individual
    };
  } catch (e) {
    console.warn('Failed to derive quality metrics:', e);
    return null;
  }
}

function displayProcessedImages(processedImages, publicDir) {
  const processedImagesGrid = document.getElementById('processedImagesGrid');
  const gridEmpty = document.getElementById('gridEmpty');
  const gridLoading = document.getElementById('gridLoading');

  // Hide loading state
  if (gridLoading) {
    gridLoading.style.display = 'none';
  }

  if (!processedImages || processedImages.length === 0) {
    if (gridEmpty) {
      gridEmpty.style.display = 'flex';
    }
    return;
  }

  // Hide empty state
  if (gridEmpty) {
    gridEmpty.style.display = 'none';
  }

  // Create carousel container for horizontal scrolling
  let imagesHtml = '<div class="image-carousel-container">';

  processedImages.forEach((imageInfo, index) => {
    const originalPath = imageInfo.original.startsWith('/static/') ? imageInfo.original : `/static/${imageInfo.original}`;
    const watermarkedPath = imageInfo.watermarked.startsWith('/static/') ? imageInfo.watermarked : `/static/${imageInfo.watermarked}`;

    imagesHtml += `
      <div class="result-grid-item" data-index="${index}">
        <div class="grid-item-header">
          <div class="grid-item-icon">
            <i class="fas fa-image"></i>
          </div>
          <div class="grid-item-title">
            <h4>Gambar ${index + 1}</h4>
            <div class="grid-item-subtitle">Perbandingan Original vs Watermarked</div>
          </div>
        </div>
        
        <div class="grid-item-comparison">
          <div class="comparison-pair">
            <div class="comparison-item">
              <div class="comparison-label">
                <i class="fas fa-file-image"></i>
                <span>Original</span>
              </div>
              <div class="grid-item-preview">
                <img src="${originalPath}" alt="Original Image ${index + 1}" loading="lazy" 
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="image-error" style="display: none;">
                  <i class="fas fa-exclamation-triangle"></i>
                  <span>Gagal memuat gambar</span>
                </div>
              </div>
            </div>
            
            <div class="comparison-item">
              <div class="comparison-label">
                <i class="fas fa-paint-brush"></i>
                <span>Watermarked</span>
              </div>
              <div class="grid-item-preview watermarked">
                <img src="${watermarkedPath}" alt="Watermarked Image ${index + 1}" loading="lazy"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="image-error" style="display: none;">
                  <i class="fas fa-exclamation-triangle"></i>
                  <span>Gagal memuat gambar</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        ${imageInfo.metrics ? `
        <div class="grid-item-metrics">
          <div class="grid-metric">
            <span class="grid-metric-value">${imageInfo.metrics.psnr != null ? Number(imageInfo.metrics.psnr).toFixed(2) + ' dB' : 'N/A'}</span>
            <span class="grid-metric-label">PSNR</span>
          </div>
          <div class="grid-metric">
            <span class="grid-metric-value">${imageInfo.metrics.mse != null ? Number(imageInfo.metrics.mse).toFixed(2) : 'N/A'}</span>
            <span class="grid-metric-label">MSE</span>
          </div>
          <div class="grid-metric">
            <span class="grid-metric-value">${imageInfo.metrics.psnr != null ? getQualityRating(imageInfo.metrics.psnr) : 'N/A'}</span>
            <span class="grid-metric-label">Kualitas</span>
          </div>
        </div>
        ` : ''}
        
        <div class="grid-item-actions">
          <button type="button" class="grid-action-btn primary" onclick="viewImageComparison(${index}, '${originalPath}', '${watermarkedPath}')">
            <i class="fas fa-eye"></i>
            <span>Lihat Detail</span>
          </button>
          <button type="button" class="grid-action-btn secondary" onclick="downloadImage('${watermarkedPath}', 'watermarked_image_${index + 1}.png')">
            <i class="fas fa-download"></i>
            <span>Unduh</span>
          </button>
        </div>
        
        <div class="grid-status-badge success">
          <i class="fas fa-check"></i>
          <span>Berhasil</span>
        </div>
      </div>
    `;
  });

  imagesHtml += '</div>';
  processedImagesGrid.innerHTML = imagesHtml;

  // Initialize carousel navigation
  initializeImageCarousel();

  // Update navigation buttons
  updateGridNavigation();
}

function getQualityRating(psnr) {
  if (psnr == null || psnr === undefined || isNaN(psnr)) return 'Unknown';
  const numPsnr = Number(psnr);
  if (numPsnr >= 50) return 'Excellent';
  if (numPsnr >= 40) return 'Very Good';
  if (numPsnr >= 30) return 'Good';
  if (numPsnr >= 20) return 'Fair';
  return 'Poor';
}

function getQualityClass(psnr) {
  if (psnr == null || psnr === undefined || isNaN(psnr)) return 'unknown';
  const numPsnr = Number(psnr);
  if (numPsnr >= 50) return 'excellent';
  if (numPsnr >= 40) return 'very-good';
  if (numPsnr >= 30) return 'good';
  if (numPsnr >= 20) return 'fair';
  return 'poor';
}

function toggleMetricAccordion(header) {
  const item = header.parentElement;
  const content = item.querySelector('.metric-accordion-content');
  const icon = header.querySelector('.accordion-icon');

  // Toggle expanded state
  const isExpanded = item.classList.contains('expanded');

  // Close all other accordion items in the same container
  const container = header.closest('.metrics-accordion');
  container.querySelectorAll('.metric-accordion-item').forEach(accordionItem => {
    accordionItem.classList.remove('expanded');
    const accordionIcon = accordionItem.querySelector('.accordion-icon');
    if (accordionIcon) {
      accordionIcon.style.transform = 'rotate(0deg)';
    }
  });

  // Toggle current item
  if (!isExpanded) {
    item.classList.add('expanded');
    icon.style.transform = 'rotate(180deg)';
  }
}

async function handleSecurityError(result) {
  const errorDetails = result.security_error;

  let errorMessage = 'Security validation failed:\n';
  errorMessage += errorDetails.error_message || 'Unknown security error';

  if (result.recommendations && result.recommendations.length > 0) {
    errorMessage += '\n\nRecommendations:\n';
    result.recommendations.forEach(rec => {
      errorMessage += `• ${rec}\n`;
    });
  }

  showAlert(errorMessage, 'error');
}

function hideResults() {
  const resultsPanel = document.getElementById('resultsPanel');
  const resultsSection = document.getElementById('resultsSection');

  // Hide both new and old results containers for compatibility
  if (resultsPanel) {
    resultsPanel.style.display = 'none';
  }
  if (resultsSection) {
    resultsSection.style.display = 'none';
  }

  const securityResultSection = document.getElementById('securityResultSection');
  if (securityResultSection) {
    securityResultSection.style.display = 'none';
  }
}

function showAlert(message, type = 'info') {
  const alertElement = document.getElementById('embedAlert');
  alertElement.className = `alert alert-${type}`;
  alertElement.textContent = message;
  alertElement.style.display = 'block';
}

function clearAlert() {
  const alertElement = document.getElementById('embedAlert');
  alertElement.style.display = 'none';
}

// Network error handling with detailed troubleshooting
function showDetailedNetworkError() {
  const alertElement = document.getElementById('embedAlert');
  alertElement.className = 'alert alert-error';

  const networkTips = [
    'Periksa koneksi internet Anda',
    'Coba refresh halaman dan ulangi proses',
    'Pastikan file dokumen tidak terlalu besar (max 50MB)',
    'Gunakan browser yang mendukung (Chrome, Firefox, Edge)',
    'Nonaktifkan ad-blocker atau firewall yang mungkin memblokir',
    'Coba lagi dalam beberapa menit'
  ];

  let errorHTML = `
    <div class="error-header">
      <i class="fas fa-wifi"></i>
      <strong>Error Koneksi Jaringan</strong>
    </div>
    <div class="error-content">
      <p>Proses embedding gagal karena masalah koneksi. Silakan coba langkah-langkah berikut:</p>
      <div class="error-recommendations">
        <ul>
  `;

  networkTips.forEach(tip => {
    errorHTML += `<li><i class="fas fa-arrow-right"></i> ${tip}</li>`;
  });

  errorHTML += `
        </ul>
      </div>
    </div>
  `;

  alertElement.innerHTML = errorHTML;
  alertElement.style.display = 'block';

  // Auto-hide after 10 seconds
  setTimeout(() => {
    alertElement.style.display = 'none';
  }, 10000);
}

// Check network connectivity
function checkNetworkConnection() {
  return navigator.onLine;
}

// Monitor network status
function initNetworkMonitoring() {
  window.addEventListener('online', function () {
    console.log('Network connection restored');
    showAlert('Koneksi internet pulih. Anda dapat melanjutkan proses.', 'success');
  });

  window.addEventListener('offline', function () {
    console.log('Network connection lost');
    showAlert('Koneksi internet terputus. Periksa koneksi Anda.', 'warning');
  });
}

// Initialize Results Tabs
function initializeResultsTabs() {
  const tabButtons = document.querySelectorAll('.results-tab-btn');
  const tabPanes = document.querySelectorAll('.results-tab-pane');

  if (!tabButtons.length || !tabPanes.length) return;

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTab = button.getAttribute('data-tab');

      // Remove active class from all buttons and panes
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabPanes.forEach(pane => pane.classList.remove('active'));

      // Add active class to clicked button and corresponding pane
      button.classList.add('active');
      const targetPane = document.getElementById(`tab-${targetTab}`);
      if (targetPane) {
        targetPane.classList.add('active');
      }

      // Handle specific tab content loading
      if (targetTab === 'images') {
        loadImagesTab();
        setTimeout(() => {
          updateGridNavigation();
        }, 100);
      } else if (targetTab === 'metrics') {
        loadMetricsTab();
      } else if (targetTab === 'details') {
        loadDetailsTab();
      }
    });
  });
}

// Load Images Tab Content
function loadImagesTab() {
  // Show loading state initially
  const gridLoading = document.getElementById('gridLoading');
  const gridEmpty = document.getElementById('gridEmpty');

  if (gridLoading) {
    gridLoading.style.display = 'flex';
  }
  if (gridEmpty) {
    gridEmpty.style.display = 'none';
  }

  if (window.currentResultData && window.currentResultData.processed_images) {
    const processed = window.currentResultData.processed_images;
    const publicDir = window.currentResultData.public_dir || '';

    // Ensure images are displayed in the grid
    displayProcessedImages(processed, publicDir);

    // Update image statistics
    updateImageStats(window.currentResultData);
  } else {
    // Hide loading and show empty state
    if (gridLoading) {
      gridLoading.style.display = 'none';
    }
    if (gridEmpty) {
      gridEmpty.style.display = 'flex';
    }
  }
}

// Load Metrics Tab Content  
function loadMetricsTab() {
  const metricsContainer = document.getElementById('embedMetrics');
  if (!metricsContainer) return;

  // Prefer stored aggregate metrics
  if (window.currentResultData && window.currentResultData.quality_metrics) {
    displayQualityMetrics(window.currentResultData.quality_metrics);
    return;
  }

  // Fallback: derive from processed images if available
  if (window.currentResultData && window.currentResultData.processed_images) {
    const derived = deriveQualityMetricsFromProcessed(window.currentResultData.processed_images);
    if (derived) {
      displayQualityMetrics(derived);
      return;
    }
  }

  // Last fallback: show a friendly empty state
  metricsContainer.innerHTML = `
    <div class="metrics-overview">
      <h4><i class="fas fa-chart-line"></i> PSNR & MSE</h4>
      <div class="metrics-summary-grid">
        <div class="metric-summary-item">
          <div class="metric-summary-label">MSE (Mean Squared Error)</div>
          <div class="metric-summary-value">-</div>
          <div class="metric-summary-description">Lebih kecil lebih baik</div>
        </div>
        <div class="metric-summary-item">
          <div class="metric-summary-label">PSNR (Peak Signal-to-Noise Ratio)</div>
          <div class="metric-summary-value">-</div>
          <div class="metric-summary-description">Lebih besar lebih baik</div>
        </div>
      </div>
    </div>
    <div class="metrics-formulas-section">
      <h4><i class="fas fa-calculator"></i> Rumus</h4>
      <div class="formulas-grid">
        <div class="formula-item">
          <h6>Mean Squared Error (MSE)</h6>
          <div class="formula-math">MSE = (1/N) × Σ(Original - Watermarked)²</div>
          <div class="formula-description">Rata-rata kuadrat selisih setiap pixel. Nilai lebih kecil menunjukkan perubahan lebih kecil.</div>
        </div>
        <div class="formula-item">
          <h6>Peak Signal-to-Noise Ratio (PSNR)</h6>
          <div class="formula-math">PSNR = 20 × log₁₀(255 / √MSE)</div>
          <div class="formula-description">Rasio kualitas relatif terhadap sinyal maksimum. Semakin tinggi (dB) semakin baik.</div>
        </div>
      </div>
    </div>`;
}

// Load Details Tab Content
function loadDetailsTab() {
  // Implementation for details tab if needed
  // Could show processing logs, security details, etc.
}

// Initialize Accordion
function initializeAccordion() {
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const targetId = header.getAttribute('data-target');
      const content = document.getElementById(targetId);
      const isActive = header.classList.contains('active');

      // Close all accordion items
      accordionHeaders.forEach(h => {
        h.classList.remove('active');
        const c = document.getElementById(h.getAttribute('data-target'));
        if (c) c.classList.remove('active');
      });

      // If item wasn't active, open it
      if (!isActive) {
        header.classList.add('active');
        if (content) content.classList.add('active');
      }
    });
  });
}

// Initialize image carousel functionality
function initializeImageCarousel() {
  const gridContainer = document.getElementById('processedImagesGrid');
  const leftBtn = document.getElementById('gridNavLeft');
  const rightBtn = document.getElementById('gridNavRight');

  if (!gridContainer || !leftBtn || !rightBtn) return;

  // Add smooth scrolling behavior
  gridContainer.style.scrollBehavior = 'smooth';

  // Set up navigation button event listeners
  leftBtn.onclick = () => {
    const carousel = gridContainer.querySelector('.image-carousel-container');
    if (carousel) {
      const scrollAmount = carousel.clientWidth * 0.8; // Scroll 80% of visible width
      carousel.scrollLeft -= scrollAmount;
    }
  };

  rightBtn.onclick = () => {
    const carousel = gridContainer.querySelector('.image-carousel-container');
    if (carousel) {
      const scrollAmount = carousel.clientWidth * 0.8; // Scroll 80% of visible width
      carousel.scrollLeft += scrollAmount;
    }
  };

  // Update navigation state on scroll
  const carousel = gridContainer.querySelector('.image-carousel-container');
  if (carousel) {
    carousel.addEventListener('scroll', updateGridNavigation);
  }

  // Initialize grid view toggle buttons
  const normalViewBtn = document.getElementById('gridViewNormal');
  const compactViewBtn = document.getElementById('gridViewCompact');

  if (normalViewBtn && compactViewBtn) {
    normalViewBtn.onclick = () => {
      setGridView('normal');
      normalViewBtn.classList.add('active');
      compactViewBtn.classList.remove('active');
    };

    compactViewBtn.onclick = () => {
      setGridView('compact');
      compactViewBtn.classList.add('active');
      normalViewBtn.classList.remove('active');
    };
  }
}

// Set grid view mode
function setGridView(mode) {
  const gridContainer = document.getElementById('processedImagesGrid');
  if (!gridContainer) return;

  const carousel = gridContainer.querySelector('.image-carousel-container');
  if (!carousel) return;

  carousel.className = `image-carousel-container ${mode === 'compact' ? 'compact' : ''}`;
}

// Update Grid Navigation (helper function)
function updateGridNavigation() {
  const gridContainer = document.getElementById('processedImagesGrid');
  const leftBtn = document.getElementById('gridNavLeft');
  const rightBtn = document.getElementById('gridNavRight');

  if (!gridContainer || !leftBtn || !rightBtn) return;

  const carousel = gridContainer.querySelector('.image-carousel-container');
  if (!carousel) return;

  const scrollLeft = carousel.scrollLeft;
  const scrollWidth = carousel.scrollWidth;
  const clientWidth = carousel.clientWidth;

  leftBtn.disabled = scrollLeft <= 0;
  rightBtn.disabled = scrollLeft >= scrollWidth - clientWidth - 10;
}

// View image comparison in modal/fullscreen
function viewImageComparison(index, originalPath, watermarkedPath) {
  // Create modal overlay
  const modalHtml = `
    <div class="image-modal-overlay" id="imageModal" onclick="closeImageModal()">
      <div class="image-modal-container" onclick="event.stopPropagation()">
        <div class="image-modal-header">
          <h3><i class="fas fa-image"></i> Perbandingan Gambar ${index + 1}</h3>
          <button type="button" class="modal-close-btn" onclick="closeImageModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="image-modal-content">
          <div class="modal-image-comparison">
            <div class="modal-image-item">
              <div class="modal-image-label">
                <i class="fas fa-file-image"></i>
                <span>Gambar Original</span>
              </div>
              <div class="modal-image-container">
                <img src="${originalPath}" alt="Original Image" />
              </div>
            </div>
            
            <div class="modal-image-divider">
              <i class="fas fa-arrow-right"></i>
            </div>
            
            <div class="modal-image-item">
              <div class="modal-image-label">
                <i class="fas fa-paint-brush"></i>
                <span>Gambar Watermarked</span>
              </div>
              <div class="modal-image-container">
                <img src="${watermarkedPath}" alt="Watermarked Image" />
              </div>
            </div>
          </div>
        </div>
        
        <div class="image-modal-actions">
          <button type="button" class="btn btn-secondary" onclick="closeImageModal()">
            <i class="fas fa-times"></i>
            <span>Tutup</span>
          </button>
          <button type="button" class="btn btn-primary" onclick="downloadImage('${watermarkedPath}', 'watermarked_image_${index + 1}.png')">
            <i class="fas fa-download"></i>
            <span>Unduh Watermarked</span>
          </button>
        </div>
      </div>
    </div>
  `;

  // Add modal to DOM
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  // Prevent background scrolling
  document.body.style.overflow = 'hidden';
}

// Close image modal
function closeImageModal() {
  const modal = document.getElementById('imageModal');
  if (modal) {
    modal.remove();
  }

  // Restore background scrolling
  document.body.style.overflow = '';
}

// Download image file
function downloadImage(imagePath, filename) {
  const link = document.createElement('a');
  link.href = imagePath;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Update results display functions
function updateResultsDisplay(result) {
  const resultsPanel = document.getElementById('resultsPanel');
  const resultsSection = document.getElementById('resultsSection');

  // Show both new and old results containers for compatibility
  if (resultsPanel) {
    resultsPanel.style.display = 'block';
  }
  if (resultsSection) {
    resultsSection.style.display = 'block';
  }

  // Update overview tab with download links
  updateOverviewTab(result);

  // Update image stats
  updateImageStats(result);

  // Store result data for tab switching
  window.currentResultData = result;

  // Show default overview tab
  const overviewTab = document.querySelector('[data-tab="overview"]');
  if (overviewTab) {
    overviewTab.click();
  }
}

function updateOverviewTab(result) {
  // Update download links
  const downloadContainer = document.getElementById('embedDownload');
  if (downloadContainer && result.download_url) {
    downloadContainer.innerHTML = `
      <div class="download-item">
        <a href="${result.download_url}" target="_blank" class="download-link">
          <i class="fas fa-download"></i>
          <span>Unduh Dokumen Watermark</span>
          <small>PDF dengan watermark QR tersembunyi</small>
        </a>
      </div>
    `;
  }

  // Update QR info
  const qrInfoContainer = document.getElementById('qrResultInfo');
  if (qrInfoContainer && result.qr_info) {
    qrInfoContainer.innerHTML = `
      <div class="qr-info-grid">
        <div class="qr-info-item">
          <span class="qr-info-label">Data:</span>
          <span class="qr-info-value">${result.qr_info.data || 'N/A'}</span>
        </div>
        <div class="qr-info-item">
          <span class="qr-info-label">Level Koreksi:</span>
          <span class="qr-info-value">${result.qr_info.error_correction || 'M'}</span>
        </div>
      </div>
    `;
  }

  // Update security info if available
  const securityCard = document.getElementById('securityCard');
  const securityInfoContainer = document.getElementById('securityResultInfo');
  if (result.security_enabled && securityCard && securityInfoContainer) {
    securityCard.style.display = 'flex';
    securityInfoContainer.innerHTML = `
      <div class="security-summary">
        <div class="security-level-badge">
          <i class="fas fa-shield-check"></i>
          <span>Level ${result.security_level || 'Standard'}</span>
        </div>
      </div>
    `;
  }
}

function updateImageStats(result) {
  const totalCount = document.getElementById('totalImagesCount');
  const processedCount = document.getElementById('processedImagesCount');
  const statsContainer = document.getElementById('embedImageStats');

  // Also update the main stats display
  const totalImages = document.getElementById('totalImages');
  const avgPSNR = document.getElementById('avgPSNR');
  const fileSize = document.getElementById('fileSize');
  const qualityScore = document.getElementById('qualityScore');

  // Determine total images from result.total_images if available
  const total = typeof result.total_images === 'number'
    ? result.total_images
    : (result.processed_images ? result.processed_images.length : 0);

  if (totalCount) totalCount.textContent = total;
  if (totalImages) totalImages.textContent = total;

  const processed = result.processed_images ? result.processed_images.length : 0;
  if (processedCount) processedCount.textContent = processed;

  // Update quality metrics in main stats
  if (result.quality_metrics) {
    if (avgPSNR) avgPSNR.textContent = Number(result.quality_metrics.psnr).toFixed(1) + ' dB';
    if (qualityScore) {
      const rating = getQualityRating(result.quality_metrics.psnr);
      qualityScore.textContent = rating;
    }
  }

  // Update file size if available
  if (result.document && result.document.size && fileSize) {
    const sizeMB = (result.document.size / (1024 * 1024)).toFixed(1);
    fileSize.textContent = sizeMB + ' MB';
  }

  if (statsContainer && (total > 0 || processed > 0)) {
    statsContainer.style.display = 'flex';
  }
}

// Helper function to update modern status items in the overview card
function updateModernStatusItem(itemId, status, title, description) {
  const statusItem = document.getElementById(itemId);
  if (!statusItem) return;

  const statusIcon = statusItem.querySelector('.status-icon-modern');
  const statusTitle = statusItem.querySelector('.status-title-modern');
  const statusDesc = statusItem.querySelector('.status-desc-modern');
  const statusCheck = statusItem.querySelector('.status-check-modern');

  // Update title and description
  if (statusTitle) statusTitle.textContent = title;
  if (statusDesc) statusDesc.textContent = description;

  // Update status classes and icons
  if (statusIcon) {
    statusIcon.className = `status-icon-modern ${status}`;
  }

  if (statusCheck) {
    const iconMap = {
      'completed': 'fas fa-check-circle text-success',
      'active': 'fas fa-spinner fa-spin text-primary',
      'error': 'fas fa-exclamation-circle text-danger',
      'pending': 'fas fa-clock text-muted'
    };
    statusCheck.innerHTML = `<i class="${iconMap[status] || iconMap.pending}"></i>`;
  }

  // Update overall status badge if all items are completed
  updateOverallStatus();
}

// Helper function to update the overall status indicator
function updateOverallStatus() {
  const overallStatus = document.getElementById('overallStatus');
  if (!overallStatus) return;

  const statusItems = ['statusDocument', 'statusQR', 'statusSecurity', 'statusProcess'];
  const completedItems = statusItems.filter(id => {
    const item = document.getElementById(id);
    return item && item.querySelector('.status-icon-modern.completed, .status-icon-modern.ready');
  });

  const statusIndicator = overallStatus.querySelector('.status-indicator');
  if (!statusIndicator) return;

  if (completedItems.length === statusItems.length) {
    statusIndicator.className = 'status-indicator completed';
    statusIndicator.textContent = 'Siap Proses';
  } else if (completedItems.length > 0) {
    statusIndicator.className = 'status-indicator preparing';
    statusIndicator.textContent = `${completedItems.length}/${statusItems.length} Siap`;
  } else {
    statusIndicator.className = 'status-indicator preparing';
    statusIndicator.textContent = 'Mempersiapkan';
  }
}
