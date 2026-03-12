import { Form, Button, Input, Space, message } from 'antd';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import feedback_dog from '@/assets/feedback_dog.png';
import bg from '@/assets/bg.png';

const { TextArea } = Input;

interface FeedbackFormData {
  name: string;
  phone: string;
  feedback: string;
}

const FeedbackForm: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const publicReviewLink = useRef('');
  const [searchParams] = useSearchParams();
  const locationId = searchParams.get('id') || '';

  useEffect(() => {
    if (!locationId) return;

    getDoc(doc(db, 'locations', locationId)).then((doc) => {
      const data = doc.data();
      const redirect = data?.redirectURL || '';
      if (redirect) {
        publicReviewLink.current = redirect;
      }
    });
  }, [locationId]);

  const handleFinish = async (values: FeedbackFormData) => {
    try {
      await addReview(values);
      message.success('Review submitted successfully!');
      form.resetFields();

      let navigateTo = '/thank-you?id=' + locationId;
      if (publicReviewLink.current) {
        navigateTo += `&redirect=${encodeURIComponent(publicReviewLink.current)}`;
      }

      navigate(navigateTo);
    } catch (error) {
      console.error('Failed to submit review:', error);
      message.error('Failed to submit review. Please try again.');
    }
  };

  // Function to add a review to Firestore (move to services)
  const addReview = async (data: FeedbackFormData) => {
    try {
      const docRef = await addDoc(
        collection(db, `reviews/reviews/${locationId}`),
        {
          ...data,
          createdAt: serverTimestamp(),
        }
      );
      return docRef.id;
    } catch (error) {
      console.error('Error adding review:', error);
      throw error;
    }
  };

  return (
    <div className="w-full flex justify-center">
      <div
        className="bg-cover bg-center p-2 w-full max-w-[430px] shadow-xl min-h-dvh flex flex-col"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          className="bg-card relative "
          requiredMark={true}
          style={{
            maxWidth: 430,
            border: '1px solid var(--border)',
            borderRadius: 40,
            display: 'flex',
            flexDirection: 'column',
            background: '#e7e7e7ff',
            paddingTop: 55,
            paddingLeft: 20,
            paddingRight: 20,
            paddingBottom: 20,
            marginTop: 'auto',
          }}
        >
          <div className="absolute -top-23 left-1/2 -translate-x-1/2 w-58">
            <img src={feedback_dog} alt="Feedback Dog" width="100%" />
          </div>

          <Space
            direction="vertical"
            style={{ width: '100%', alignItems: 'center', marginBottom: 12 }}
          >
            <p
              className="font-recoleta text-brand"
              style={{
                fontWeight: 500,
                fontSize: '22px',
                textAlign: 'center',
                marginTop: '20px',
                width: '220px',
              }}
            >
              We&apos;d love to hear your feedback!
            </p>
          </Space>

          <Form.Item
            style={{ color: 'var(--card) !important' }}
            name="name"
            rules={[{ required: true }]}
          >
            <Input
              placeholder="Name"
              className="!font-recoleta dark:!bg-primary !py-4 !bg-input-bg !text-hint placeholder:!text-hint"
              style={{ borderRadius: 14, paddingLeft: 14 }}
              value={name}
              onChange={(e) => {
                const letters = e.target.value
                  .replace(/\d/g, '') // Remove numbers
                  .replace(/\s+/g, ' ');
                setName(letters);
                form.setFieldValue('name', letters);
              }}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            rules={[
              {
                required: true,
                pattern: /^\d{10}$/,
                message: 'Enter exactly 10 digits',
              },
            ]}
          >
            <Input
              type="tel"
              className="!font-recoleta dark:!bg-primary !py-4 !bg-input-bg !text-hint placeholder:!text-hint"
              style={{ borderRadius: 14, paddingLeft: 14 }}
              placeholder="Phone"
              value={phoneNumber}
              onChange={(e) => {
                const number = e.target.value.replace(/\D/g, '');
                setPhoneNumber(number);
                form.setFieldValue('phone', number);
              }}
              maxLength={10}
            />
          </Form.Item>

          <Form.Item
            name="feedback"
            rules={[{ required: true, message: 'Please share your feedback!' }]}
          >
            <TextArea
              className="!font-recoleta dark:!bg-primary !bg-input-bg !text-hint placeholder:!text-hint !py-4"
              style={{ borderRadius: 14, paddingLeft: 14 }}
              rows={4}
              placeholder="Please tell us how we can improve:"
            />
          </Form.Item>

          <Form.Item className="!mt-auto !mb-0">
            <Button
              type="primary"
              htmlType="submit"
              block
              className="!font-recoleta !py-6 !rounded-lg !bg-mint !text-brand"
              style={{
                fontWeight: 400,
                fontSize: '18px',
              }}
            >
              Submit Feedback
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default FeedbackForm;
