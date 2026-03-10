import { db } from '@/config/firebase';
import { Button } from 'antd';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import bg from '@/assets/bg.png';
import review_dog from '@/assets/review_dog.png';

export default function ThankYou() {
  const [searchParams] = useSearchParams();
  const locationId = searchParams.get('id');
  const redirectExists = !!searchParams.get('redirect');
  const navigate = useNavigate();
  const [redirectURL, setRedirectURL] = useState(
    redirectExists ? decodeURIComponent(searchParams.get('redirect') || '') : ''
  );
  const [hideReviewButton, setHideReviewButton] = useState(!redirectExists);

  useEffect(() => {
    if (!locationId) {
      navigate('/signin', { replace: true });
      return;
    }
    if (locationId) {
      getDoc(doc(db, 'locations', locationId)).then((doc) => {
        const data = doc.data();
        const redirectURL = data?.redirectURL || '';
        setRedirectURL(redirectURL);
        if (!redirectURL) {
          setHideReviewButton(true);
        }
      });
    }
  }, [locationId, navigate, setRedirectURL]);

  return (
    <div className="w-full flex justify-center">
      <div
        className="w-full max-w-sm rounded-[40px] overflow-hidden border border-gray-200 p-2 pt-24 shadow-xl"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="h-56 relative flex justify-center">
          <img
            src={review_dog}
            alt="Dog"
            className="h-55 absolute -bottom-26"
          />
        </div>

        <div className="bg-gray-200 px-5 pt-40 pb-6 text-center rounded-[40px]">
          <h2 className="font-recoleta font-medium text-2xl text-stone-600 m-0 px-2">
            Our manager will contact you ASAP
          </h2>
          <p className="font-recoleta text-stone-600 text-sm px-10 mt-4">
            Please do not leave bad review on google it will hurt our business a
            lot
          </p>

          {!hideReviewButton && (
            <Button
              onClick={() => {
                window.location.href = redirectURL;
              }}
              className="!font-recoleta mt-15 w-full h-auto !text-stone-600 !text-lg !p-6 !rounded-xl border-none shadow-none cursor-pointer !bg-mint"
            >
              Leave google review
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
