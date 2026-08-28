exports.handler = async function () {

  const token = process.env.NETLIFY_TOKEN;
  const siteId = process.env.NETLIFY_SITE_ID;
  const formIdFromEnv = process.env.NETLIFY_FORM_ID;
  const formName = process.env.NETLIFY_FORM_NAME || 'mensajes-coni';

  if (!token) {
    return jsonResponse(500, {
      error: 'Falta NETLIFY_TOKEN'
    });
  }

  try {

    let formId = formIdFromEnv;

    if (!formId) {

      if (!siteId) {
        return jsonResponse(500, {
          error: 'Falta NETLIFY_SITE_ID o NETLIFY_FORM_ID'
        });
      }

      const formsResponse = await fetch(
        `https://api.netlify.com/api/v1/sites/${siteId}/forms`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!formsResponse.ok) {
        return jsonResponse(formsResponse.status, {
          error: 'No se pudieron leer los formularios del sitio'
        });
      }

      const forms = await formsResponse.json();

      const form = forms.find(item => item.name === formName);

      if (!form) {
        return jsonResponse(404, {
          error: `No se encontró el formulario ${formName}`
        });
      }

      formId = form.id;

    }

    const submissionsResponse = await fetch(
      `https://api.netlify.com/api/v1/forms/${formId}/submissions`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!submissionsResponse.ok) {
      return jsonResponse(submissionsResponse.status, {
        error: 'No se pudieron leer los mensajes',
        status: submissionsResponse.status
      });
    }

    const submissions = await submissionsResponse.json();

    const mensajes = submissions.map(item => {

      const data = item.data || {};

      return {
        nombre:
          data.nombre ||
          data.Nombre ||
          data['Tu Nombre'] ||
          data['Tu Nombre:'] ||
          '',

        mensaje:
          data.mensaje ||
          data.Mensaje ||
          data['Tu Mensaje Para Coni'] ||
          data['Tu Mensaje Para Coni:'] ||
          '',

        fotoUrl:
          getFotoUrl(data.foto) ||
          getFotoUrl(data.Foto) ||
          getFotoUrl(data['Una Foto']) ||
          getFotoUrl(data['Una Foto Con Ella (Opcional)']) ||
          getFotoUrl(data['Una Foto Con Ella (Opcional):']) ||
          '',

        cancion: data.cancion || data.Cancion || '',

        createdAt: item.created_at || ''
      };

    });

    mensajes.sort((a, b) => {
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

    return jsonResponse(200, mensajes);

  } catch (error) {

    return jsonResponse(500, {
      error: 'Error interno leyendo mensajes',
      detail: error.message
    });

  }

};

function jsonResponse(statusCode, data) {

  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(data)
  };

}

function getFotoUrl(foto) {

  if (!foto) return '';

  if (typeof foto === 'string') {
    return foto;
  }

  if (Array.isArray(foto) && foto[0]) {
    return foto[0].url || foto[0].secure_url || foto[0].href || '';
  }

  if (typeof foto === 'object') {
    return foto.url || foto.secure_url || foto.href || '';
  }

  return '';

}
