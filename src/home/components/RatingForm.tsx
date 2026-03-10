import { Button, Space, Image } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getDoc } from 'firebase/firestore';
import { doc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import NoIcon from '@/components/ui/NoIcon';

import bg_rating from '@/assets/bg_rating.png';
import bg from '@/assets/bg.png';
import map from '@/assets/map.png';
import rating_dog from '@/assets/rating_dog.png';
import star_dog from '@/assets/star_dog.png';

const RatingForm: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const perfect = params.get('perfect') === 'true';

  const [locationData, setLocationData] = useState({
    displayName: '',
    photoURL: '',
    redirectURL: '',
    address: '',
    phone: '',
  });

  useEffect(() => {
    const locationId = params.get('id');
    if (!locationId) {
      navigate('/signin', { replace: true });
      return;
    }
    getDoc(doc(db, 'locations', locationId || '')).then((doc) => {
      const data = doc.data();
      if (!data) {
        navigate('/signin', { replace: true });
        return;
      }
      setLocationData({
        displayName: data?.displayName || '',
        photoURL: data?.photoURL || '',
        redirectURL: data?.redirectURL || '',
        address: data?.address || '',
        phone: data?.phone || '',
      });
    });
  }, [params, navigate]);

  /*
  const handleFinish = useCallback(
    async (values: { rating: number }) => {
      const locationId = params.get('id');
      if (values.rating === 5) {
        // Capture 5 star rating too
        try {
          if (!locationId) {
            return;
          }
          const docRef = await addDoc(
            collection(db, `reviews/reviews/${locationId}`),
            {
              rating: '5',
              name: 'FIVE_STAR_REVIEW',
              createdAt: serverTimestamp(),
            }
          );
          return docRef.id;
        } catch (error) {
          console.error('Error adding review:', error);
          throw error;
        } finally {
          if (!locationData.redirectURL) {
            navigate('/thank-you');
          } else {
            window.location.href = locationData.redirectURL;
          }
        }
      } else {
        // Navigate to feedback page for ratings less than 5
        navigate('/feedback?id=' + locationId);
      }
    },
    [params, navigate, locationData]
  );
  */

  const mapCoords = locationData.redirectURL.match(
    /@(-?\d+\.\d+),(-?\d+\.\d+)/
  );

  const renderMap = () => {
    if (mapCoords) {
      const [, lat, lng] = mapCoords;
      return (
        <iframe
          src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
          width="150%"
          height="130"
          style={{ border: 0, display: 'block' }}
          loading="lazy"
        />
      );
    }
    return (
      <img src={map} alt="Location" className="w-full h-full object-cover" />
    );
  };

  const formatPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 10) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return phone;
  };

  const collectFeedback = useCallback(() => {
    const locationId = params.get('id');
    if (!locationId) {
      return;
    }
    navigate('/feedback?id=' + locationId);
  }, [params, navigate]);

  if (perfect) {
    return (
      <div className="w-full flex justify-center">
        <div
          className="w-full max-w-sm rounded-[40px] overflow-hidden border border-gray-200 p-2 pt-20 shadow-xl"
          style={{
            backgroundImage: `url(${bg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="h-56 relative flex justify-center">
            <img
              src={star_dog}
              alt="Star Dog"
              className="h-52 absolute -bottom-42"
            />
          </div>

          <div className="bg-gray-200 px-5 pt-50 pb-6 text-center rounded-[40px]">
            <h2 className="font-recoleta font-medium text-2xl text-stone-600 mt-5">
              You're a star!
            </h2>
            <p className="font-recoleta text-stone-600 text-sm px-10 mt-4">
              You're a star!
              <br />
              Help others find us by sharing your experience.
            </p>

            {locationData.redirectURL && (
              <Button
                onClick={() => {
                  const url = locationData.redirectURL.match(/^https?:\/\//)
                    ? locationData.redirectURL
                    : `https://${locationData.redirectURL}`;
                  window.location.href = url;
                }}
                className="!font-recoleta mt-15 w-full h-auto !text-stone-600 !text-lg !p-7 !rounded-2xl border-none shadow-none cursor-pointer !bg-pink"
              >
                Please leave your rating here!
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-full flex justify-center items-center">
      <div className="w-full mx-auto max-w-sm p-2 rounded-2xl bg-warm shadow-xl">
        <Space
          direction="vertical"
          style={{
            width: '100%',
            backgroundImage: `url(${bg_rating})`,
            paddingTop: 60,
            paddingBottom: 10,
            paddingLeft: 5,
            paddingRight: 5,
            borderRadius: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {locationData.photoURL ? (
              <Image
                width={100}
                src={locationData.photoURL}
                alt="Company Logo"
                preview={false}
                style={{ borderRadius: 16, objectFit: 'contain' }}
              />
            ) : (
              <NoIcon />
            )}
          </div>
          {/* <Title className="!text-foreground mt-4" level={3}>
            {locationData.displayName || 'Company Name'}
          </Title> */}

          {(mapCoords || locationData.address || locationData.phone) && (
          <div
            className="mt-10 w-full rounded-xl overflow-hidden relative"
            style={{ height: 100 }}
          >
            {renderMap()}
            {(locationData.address || locationData.phone) && (
              <div
                className="absolute inset-y-0 left-0 flex items-center px-3 py-2 rounded-xl"
                style={{
                  width: '50%',
                  background:
                    'linear-gradient(to right, rgba(255,255,255,0.95) 60%, rgba(255,255,255,0))',
                }}
              >
                <p
                  className="font-recoleta text-brand text-xs font-normal leading-tight m-0 overflow-hidden"
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {locationData.address && (
                    <span style={{ display: 'block' }}>
                      {locationData.address}
                    </span>
                  )}
                  {locationData.phone && (
                    <span style={{ display: 'block' }}>
                      {formatPhone(locationData.phone)}
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
          )}
        </Space>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <h2 className="font-recoleta mt-10 text-brand text-2xl font-medium">
            How was your Experience?
          </h2>

          <p className="font-recoleta mt-5 text-brand text-lg">
            Your opinion matters to us
          </p>

          <div className="mt-5 px-5">
            <img src={rating_dog} alt="Dog" width={'full'} />
          </div>

          <div className="flex justify-center gap-x-10 w-full mt-12 pb-10">
            <Button
              type="primary"
              danger
              onClick={collectFeedback}
              className="btn-bad !font-recoleta !bg-mint !text-brand"
              style={{
                padding: '20px 25px',
                borderRadius: 12,
              }}
            >
              Bad
            </Button>
            <Button
              type="primary"
              onClick={() => {
                const locationId = params.get('id');
                navigate('/?id=' + locationId + '&perfect=true');
              }}
              className="btn-good !font-recoleta !bg-pink !text-brand"
              style={{
                padding: '20px 25px',
                borderRadius: 12,
              }}
            >
              Perfect
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RatingForm;
