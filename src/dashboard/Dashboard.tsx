import { useEffect, useState, useMemo } from 'react';
import { db, firebaseApp } from '../config/firebase';
import {
  getDocs,
  collection,
  type DocumentData,
  QuerySnapshot,
  query,
  where,
} from 'firebase/firestore';
import { Timestamp } from 'firebase/firestore';

import {
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { MonthPicker } from './MonthPicker';

const RATINGS = ['1', '2', '3', '4', '5'];
type Rating = (typeof RATINGS)[number];

interface Review {
  id: string;
  name: string;
  phone: number;
  feedback: string;
  createdAt: Timestamp;
  rating?: Rating;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const auth = useMemo(() => getAuth(firebaseApp), []);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentMonthInUTC] = useState(new Date().getMonth());
  const [selectedMonth, setSelectedMonth] = useState('all');

  const { months, relativeLabels } = useMemo(() => {
    const months = [
      { name: 'January', value: 0 },
      { name: 'February', value: 1 },
      { name: 'March', value: 2 },
      { name: 'April', value: 3 },
      { name: 'May', value: 4 },
      { name: 'June', value: 5 },
      { name: 'July', value: 6 },
      { name: 'August', value: 7 },
      { name: 'September', value: 8 },
      { name: 'October', value: 9 },
      { name: 'November', value: 10 },
      { name: 'December', value: 11 },
    ];

    const laterMonths = months.filter((m) => m.value > currentMonthInUTC);
    const earlierMonths = months.filter((m) => m.value <= currentMonthInUTC);
    const sortedMonths = [...laterMonths, ...earlierMonths].reverse();

    const relativeLabels: Record<string, string> = {
      [sortedMonths[0].name]: 'this month',
      [sortedMonths[1].name]: 'last month',
      yearolder: 'Year+',
    };

    sortedMonths.forEach((m, i) => {
      if (relativeLabels[m.name]) {
        return;
      }

      let year = new Date().getUTCFullYear();
      if (i > 0 && m.value > currentMonthInUTC) {
        year -= 1;
      }

      relativeLabels[m.name] = `${m.name} ${year}`;
    });

    return { months: sortedMonths, relativeLabels };
  }, [currentMonthInUTC]);

  const { stars, averageRating, totalRatings } = useMemo(() => {
    const stars: Record<string, Review[]> = {
      '1': [],
      '2': [],
      '3': [],
      '4': [],
      '5': [],
      UNCAPTURED: [], // Feedback reviews did not capture rating initially.
    };

    let averageRating = 0;
    let totalRatings = 0;

    reviews.forEach((review) => {
      if (!review.rating || !RATINGS.includes(review.rating)) {
        stars.UNCAPTURED.push(review);
        return;
      }
      stars[review.rating].push(review);
      averageRating += parseInt(review.rating);
      totalRatings++;
    });
    averageRating = totalRatings > 0 ? averageRating / totalRatings : 0;

    return { stars, averageRating, totalRatings };
  }, [reviews]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const uid = auth.currentUser?.uid || '';
        if (!uid) {
          console.log('No uid');
          return;
        }

        let reviewsCollection: QuerySnapshot<DocumentData, DocumentData>;

        const dbCollection = collection(db, `reviews/reviews/${uid}`);

        if (selectedMonth === 'all') {
          reviewsCollection = await getDocs(dbCollection);
        } else if (selectedMonth === 'yearolder') {
          // Get todays date
          const today = new Date();

          // Get last day of today's month in the previous calendar year.
          const lastYear = today.getFullYear() - 1;
          today.setUTCFullYear(lastYear);
          today.setUTCMonth(currentMonthInUTC + 1);
          today.setUTCDate(0);
          today.setUTCHours(23, 59, 59, 999);

          const q = query(
            dbCollection,
            where('createdAt', '<', Timestamp.fromDate(today))
          );

          reviewsCollection = await getDocs(q);
        } else {
          const monthVal =
            months.find((m) => m.name === selectedMonth)?.value ??
            months[0].value;

          const monthStart = new Date();
          monthStart.setUTCDate(1);
          monthStart.setUTCMonth(monthVal);
          monthStart.setUTCHours(0, 0, 0, 0);

          const year = monthStart.getUTCFullYear();

          monthStart.setUTCFullYear(
            monthVal > currentMonthInUTC ? year - 1 : year
          );

          const monthStartTimestamp = Timestamp.fromDate(monthStart);

          monthStart.setUTCMonth(monthVal + 1);
          monthStart.setUTCDate(0);
          monthStart.setUTCHours(23, 59, 59, 999);
          const monthEndTimestamp = Timestamp.fromDate(monthStart);

          const q = query(
            dbCollection,
            where('createdAt', '>=', monthStartTimestamp),
            where('createdAt', '<=', monthEndTimestamp)
          );

          reviewsCollection = await getDocs(q);
        }

        const reviewsList = reviewsCollection.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReviews(reviewsList as Review[]);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        navigate('/signin', { replace: true });
      } else {
        fetchReviews();
      }
    });

    return () => unsubscribe();
  }, [
    auth,
    auth.currentUser,
    currentMonthInUTC,
    months,
    navigate,
    selectedMonth,
  ]);

  const data = useMemo(() => {
    return [
      {
        name: '1 stars',
        value: stars['1'].length,
        color: 'red',
      },
      {
        name: '2 stars',
        value: stars['2'].length,
        color: 'yellow',
      },
      { name: '3 stars', value: stars['3'].length, color: '#fd9a00' },
      {
        name: '4 stars',
        value: stars['4'].length,
        color: 'teal',
      },
      {
        name: '5 stars',
        value: stars['5'].length,
        color: '#61b000',
      },
      // { name: 'No rating', value: stars['UNCAPTURED'].length, color: 'gray' },
    ];
  }, [stars]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between py-4 text-3xl font-bold">
        <div className="flex flex-col sm:flex-row sm:space-x-4 sm:items-center">
          <h2>Ratings</h2>
          {relativeLabels[selectedMonth] && (
            <span className="!text-xs text-muted-foreground">
              {relativeLabels[selectedMonth]}
            </span>
          )}
        </div>
        {/* Date filters */}
        <div className="relative text-lg font-semibold">
          <MonthPicker
            onValueChange={(value) => setSelectedMonth(value)}
            value={selectedMonth}
            months={months}
          />
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} width={20} />
          <Tooltip />
          <Bar dataKey="value" name="reviews">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex flex-col space-y-2 sm:flex-row sm:justify-between mt-12">
        <div className="flex-1">
          <h3 className="text-lg">Total Reviews: {totalRatings}</h3>
        </div>
        <div className="flex-1">
          <h3 className="text-lg">Average: {averageRating.toFixed(1)}</h3>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
