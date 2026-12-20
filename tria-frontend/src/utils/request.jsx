export const request = async (url, method, data) => {
  const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;

  let response;
  try {
    response = await fetch(url, {
      headers: isFormData ? undefined : { 'content-type': 'application/json' },
      method: method || 'GET',
      body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
    });
  } catch {
    throw new Error('Не удалось связаться с сервером');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Сервер вернул некорректный ответ');
  }

  if (!response.ok || result?.error) {
    const error = new Error(result?.error || 'Не удалось выполнить запрос');
    error.status = response.status;
    throw error;
  }

  return result;
};
