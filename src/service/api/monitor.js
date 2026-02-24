export const apiMonitorHRM = response => {
  response?.data?.data ||
  response?.data?.message === 'SUCCESS' ||
  response?.data?.success
    ? console.log(
        '%c API_RESPONSE HRM! %c' + response.config.url,
        'background: #222; color: #bada55; font-size:16px',
        'background:red;color:white;',
      )
    : console.log(
        '%c API_RESPONSE HRM! %c' + response.config.url,
        'background: #222; color: #ff7788; font-size:16px',
        'background:red;color:white;',
      );
  console.log(response);
};

export const apiMonitorCRM = response => {
  response?.data?.type === 'success' ||
  response?.data?.data ||
  response?.data?.success
    ? console.log(
        '%c API_RESPONSE CRM! %c' + response.config.url,
        'background: #222; color: #bada55; font-size:16px',
        'background:red;color:white;',
      )
    : console.log(
        '%c API_RESPONSE CRM! %c' + response.config.url,
        'background: #222; color: #ff7788; font-size:16px',
        'background:red;color:white;',
      );
  console.log(response);
};
