const { onDocumentCreated } = require('firebase-functions/v2/firestore');

const admin = require('firebase-admin');
const sgMail = require('@sendgrid/mail');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { auth } = require("firebase-functions/v1");
const { getFirestore } = require('firebase-admin/firestore');

admin.initializeApp();

const allowedOrigins = [
  /review-defender\.vercel\.app\/?$/,

];

exports.sendReviewEmail = onDocumentCreated(
  {
    document: 'reviews/reviews/{locationId}/{reviewId}',
  },
  async (event) => {
    const review = event.data?.data();

    if (!review) {
      console.log('No review data found');
      return;
    }
    const sendgridApiKey = process.env.SENDGRID_API_KEY;
    if (!sendgridApiKey) {
      console.error('SendGrid API key is not defined');
      return;
    }

    sgMail.setApiKey(sendgridApiKey);

    const locationId = event?.params?.locationId;
    const location = await getFirestore().doc(`locations/${locationId}`).get();
    const locationName = location.data()?.displayName || '';

    const msg = {
      to: 'aokunevich@gmail.com',
      from: 'alex@smartroster.club',
      subject:
        'New Review Submitted' +
        `${locationName ? ` for ${locationName}` : ''}`,
      text: `
        New review received:
        Name: ${review.name || 'N/A'}
        Phone: ${review.phone || 'N/A'}
        Feedback: ${review.feedback || 'N/A'}
        Rating: ${review.rating || 'N/A'}
        Location Name: ${locationName || 'N/A'}
        Location ID: ${locationId || 'N/A'}
      `,
      html: `
        <h2>New Review Submitted</h2>
        <p><strong>Name:</strong> ${review.name || 'N/A'}</p>
        <p><strong>Phone:</strong> ${review.phone || 'N/A'}</p>
        <p><strong>Feedback:</strong> ${review.feedback || 'N/A'}</p>
        <p><strong>Rating:</strong> ${review.rating || 'N/A'}</p>
        <p><strong>Location Name:</strong> ${location.data()?.displayName || 'N/A'}</p>
        <p><strong>Location ID:</strong> ${locationId || 'N/A'}</p>
      `,
    };

    try {
      await sgMail.send(msg);
      console.log('Email sent!');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }
);

const isUserAdmin = async (email) => {
  const db = getFirestore();
  const snapshot = await db.collection(`admins`).doc('admins').get();
  const admins = snapshot.data()?.data;
  return (
    Array.isArray(admins) &&
    admins.some((admin) => admin.toLowerCase() === email.toLowerCase())
  );
};

exports.isAdmin = onCall({ cors: allowedOrigins }, async (request) => {
  const email = request.auth.token.email || null;
  if (!email) {
    return false;
  }
  return await isUserAdmin(email);
});

exports.deleteUser = onCall({ cors: allowedOrigins }, async (request) => {
  const email = request.auth.token.email || null;
  if (!email) {
    throw new HttpsError('unauthenticated');
  }

  const isAuthorized = await isUserAdmin(email);
  if (!isAuthorized) {
    throw new HttpsError('permission-denied');
  }

  const userId = request.data.userId;
  if (!userId) {
    throw new HttpsError('invalid-argument');
  }

  const promises = [
    getFirestore().doc(`locations/${userId}`).delete(),
    admin.auth().deleteUser(userId),
  ];

  return Promise.all(promises);
});


exports.createLocation = auth.user().onCreate(async (user, context) => {
  const location = {
    id: user.uid,
    displayName: user.displayName || '',
    photoURL: user.photoURL || '',
    redirectURL: user.redirectURL || '',
  };
  try {
    await getFirestore().doc(`locations/${user.uid}`).set(location);
  } catch (error) {
    console.error(`Error creating location for user ${user.uid}: `, error);
    return false;
  }
  return true
});