const admin = require('firebase-admin');

// Leemos la clave de servicio desde las variables de entorno (GitHub Secrets)
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function borrarPasesViejos() {
  const ahora = admin.firestore.Timestamp.now();
  const hace10Minutos = new admin.firestore.Timestamp(
    ahora.seconds - (10 * 60),
    ahora.nanoseconds
  );

  const snapshot = await db.collection("pases_salida")
    .where("estatus", "==", "Pendiente_Jefe")
    .where("fecha_registro", "<", hace10Minutos)
    .get();

  if (snapshot.empty) {
    console.log("✅ No hay pases pendientes de más de 10 minutos.");
    return;
  }

  const batch = db.batch();

  snapshot.forEach(doc => {
    batch.delete(doc.ref);
    console.log(`🗑️ Borrando: ${doc.id}`);
  });

  await batch.commit();
  console.log(`✅ Se borraron ${snapshot.size} pases.`);
}

borrarPasesViejos().catch(console.error);
