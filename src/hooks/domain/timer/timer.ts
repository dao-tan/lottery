import { useState, useEffect } from 'react';

const useCountdownTimer = (initialMinutes = 0) => {
    const [timeLeft, setTimeLeft] = useState(initialMinutes * 60); // Convert minutes to seconds
    const [isActive, setIsActive] = useState(false); // Trạng thái đếm ngược

    useEffect(() => {
        if (!isActive || timeLeft <= 0) return;

        const interval = setInterval(() => {
            setTimeLeft((prevTime) => prevTime - 1);
        }, 1000);

        return () => clearInterval(interval); // Cleanup on unmount or stop
    }, [isActive, timeLeft]);

    const startTimer = () => setIsActive(true);
    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(initialMinutes * 60);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return { minutes, seconds, timeLeft, startTimer, resetTimer };
};

export default useCountdownTimer;
