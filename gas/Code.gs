const SPREADSHEET_ID = '1J6tMP8iDyk_Lm-r8KKYvs_GPmnlf0G-a4pkN8u6Gp_U';
const SHEET_NAME = 'Applicants';

const HEADERS = [
  'id',
  'name',
  'phone',
  'email',
  'position',
  'status',
  'note',
  'created_at',
  'updated_at',
];

const STATUS_ORDER = {
  Applied: 1,
  Interview: 2,
  Passed: 3,
  Rejected: 3,
};

function doGet() {
  try {
    return jsonResponse({
      success: true,
      data: getApplicants(),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

function doPost(e) {
  try {
    const body = parseRequestBody(e);

    if (body.action === 'create') {
      return jsonResponse({
        success: true,
        data: createApplicant(body.payload),
      });
    }

    if (body.action === 'update') {
      return jsonResponse({
        success: true,
        data: updateApplicant(body.id, body.payload),
      });
    }

    if (body.action === 'delete') {
      deleteApplicant(body.id);
      return jsonResponse({
        success: true,
        data: { id: body.id },
      });
    }

    throw new Error('Invalid action.');
  } catch (error) {
    return errorResponse(error);
  }
}

function getApplicants() {
  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();

  if (values.length <= 1) {
    return [];
  }

  return values
    .slice(1)
    .filter(row => row.some(value => value !== ''))
    .map(rowToApplicant)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function createApplicant(payload) {
  const sheet = getSheet();
  const applicants = getApplicants();
  const now = new Date().toISOString();
  const data = normalizeApplicantPayload(payload);

  validateApplicant(data);
  ensureUniqueApplicant(applicants, data.email, data.phone);

  const applicant = {
    id: Utilities.getUuid(),
    name: data.name,
    phone: data.phone,
    email: data.email,
    position: data.position,
    status: data.status || 'Applied',
    note: data.note || '',
    created_at: now,
    updated_at: now,
  };

  sheet.appendRow(HEADERS.map(header => applicant[header]));
  return applicant;
}

function updateApplicant(id, payload) {
  if (!id) {
    throw new Error('Missing applicant id.');
  }

  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();
  const applicants = values.slice(1).map(rowToApplicant);
  const rowIndex = applicants.findIndex(applicant => applicant.id === id);

  if (rowIndex === -1) {
    throw new Error('Applicant not found.');
  }

  const currentApplicant = applicants[rowIndex];
  const data = normalizeApplicantPayload({
    ...currentApplicant,
    ...payload,
  });

  validateApplicant(data);
  validateStatusTransition(currentApplicant.status, data.status);
  ensureUniqueApplicant(applicants, data.email, data.phone, id);

  const updatedApplicant = {
    ...currentApplicant,
    name: data.name,
    phone: data.phone,
    email: data.email,
    position: data.position,
    status: data.status,
    note: data.note || '',
    updated_at: new Date().toISOString(),
  };

  sheet.getRange(rowIndex + 2, 1, 1, HEADERS.length).setValues([
    HEADERS.map(header => updatedApplicant[header]),
  ]);

  return updatedApplicant;
}

function deleteApplicant(id) {
  if (!id) {
    throw new Error('Missing applicant id.');
  }

  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();
  const applicants = values.slice(1).map(rowToApplicant);
  const rowIndex = applicants.findIndex(applicant => applicant.id === id);

  if (rowIndex === -1) {
    throw new Error('Applicant not found.');
  }

  sheet.deleteRow(rowIndex + 2);
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  ensureHeaders(sheet);
  return sheet;
}

function ensureHeaders(sheet) {
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const hasCorrectHeaders = HEADERS.every((header, index) => firstRow[index] === header);

  if (hasCorrectHeaders) {
    return;
  }

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
}

function rowToApplicant(row) {
  return HEADERS.reduce((applicant, header, index) => {
    const value = row[index];
    applicant[header] = value instanceof Date ? value.toISOString() : String(value || '');
    return applicant;
  }, {});
}

function normalizeApplicantPayload(payload) {
  if (!payload) {
    throw new Error('Missing payload.');
  }

  return {
    name: String(payload.name || '').trim(),
    phone: String(payload.phone || '').trim(),
    email: String(payload.email || '').trim().toLowerCase(),
    position: String(payload.position || '').trim(),
    status: String(payload.status || 'Applied').trim(),
    note: String(payload.note || '').trim(),
  };
}

function validateApplicant(applicant) {
  if (!applicant.name) {
    throw new Error('Name is required.');
  }

  if (!applicant.phone) {
    throw new Error('Phone is required.');
  }

  if (!applicant.email) {
    throw new Error('Email is required.');
  }

  if (!applicant.position) {
    throw new Error('Position is required.');
  }

  if (!isValidEmail(applicant.email)) {
    throw new Error('Invalid email format.');
  }

  if (!/^[0-9]+$/.test(applicant.phone)) {
    throw new Error('Phone must contain only numbers.');
  }

  validateStatus(applicant.status);
}

function validateStatus(status) {
  if (!Object.prototype.hasOwnProperty.call(STATUS_ORDER, status)) {
    throw new Error('Invalid status.');
  }
}

function validateStatusTransition(currentStatus, nextStatus) {
  validateStatus(currentStatus);
  validateStatus(nextStatus);

  if (currentStatus === nextStatus) {
    return;
  }

  if (currentStatus === 'Passed' || currentStatus === 'Rejected') {
    throw new Error('Cannot change status after Passed or Rejected.');
  }

  if (STATUS_ORDER[nextStatus] < STATUS_ORDER[currentStatus]) {
    throw new Error('Cannot move status backward.');
  }

  if (currentStatus === 'Applied' && (nextStatus === 'Passed' || nextStatus === 'Rejected')) {
    throw new Error('Applicant must be Interview before final status.');
  }
}

function ensureUniqueApplicant(applicants, email, phone, ignoreId) {
  const duplicate = applicants.find(applicant => {
    if (ignoreId && applicant.id === ignoreId) {
      return false;
    }

    return applicant.email === email || String(applicant.phone) === String(phone);
  });

  if (!duplicate) {
    return;
  }

  if (duplicate.email === email) {
    throw new Error('Email already exists.');
  }

  throw new Error('Phone already exists.');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseRequestBody(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error('Missing request body.');
  }

  try {
    return JSON.parse(e.postData.contents);
  } catch (error) {
    throw new Error('Invalid JSON body.');
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function errorResponse(error) {
  return jsonResponse({
    success: false,
    error: error.message || 'Something went wrong.',
  });
}
