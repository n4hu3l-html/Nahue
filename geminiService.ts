
export const generatePoeticProse = async (): Promise<string> => {
  // Retornamos la prosa exacta solicitada por el usuario para asegurar que no sea alterada por la IA
  const userProse = `Amarte no es un evento estático ni un relámpago que se agota en su propio brillo; es más bien un idioma que reinventamos cada mañana. No se trata de buscar grandes gestos de película, sino de encontrar la magia en la forma en que el café se enfría mientras arreglamos el mundo, o en ese silencio cómodo que solo se alcanza cuando dos almas ya no tienen nada que ocultarse.

Eres ese lugar donde mis dudas se calman y mi risa encuentra su eco más genuino. En un mundo que siempre tiene prisa por llegar a ninguna parte, caminar a tu lado se siente como haber llegado finalmente a casa. No te quiero porque me complementes —pues ya estamos completos—, sino porque el viaje es infinitamente más lúcido y vibrante cuando tus ojos son el cristal a través del cual miro el futuro.

Al final, el amor de verdad es esto: dos voluntades que deciden, cada día, ser el refugio del otro.`;

  // Simulamos una pequeña demora de red para que la pantalla de carga se vea natural
  return new Promise((resolve) => {
    setTimeout(() => resolve(userProse), 500);
  });
};
