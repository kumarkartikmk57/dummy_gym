// Motivation quotes for gym and fitness
import { MotivationQuote } from '../types';

export const motivationQuotes: MotivationQuote[] = [
    {
        text: "The only bad workout is the one that didn't happen.",
        author: "Unknown"
    },
    {
        text: "Your body can stand almost anything. It's your mind that you have to convince.",
        author: "Unknown"
    },
    {
        text: "The pain you feel today will be the strength you feel tomorrow.",
        author: "Arnold Schwarzenegger"
    },
    {
        text: "Don't limit your challenges. Challenge your limits.",
        author: "Unknown"
    },
    {
        text: "The only way to define your limits is by going beyond them.",
        author: "Arthur C. Clarke"
    },
    {
        text: "Success isn't always about greatness. It's about consistency.",
        author: "Dwayne Johnson"
    },
    {
        text: "The hard days are the best because that's when champions are made.",
        author: "Gabby Douglas"
    },
    {
        text: "Strength does not come from the physical capacity. It comes from an indomitable will.",
        author: "Mahatma Gandhi"
    },
    {
        text: "The body achieves what the mind believes.",
        author: "Napoleon Hill"
    },
    {
        text: "Push yourself because no one else is going to do it for you.",
        author: "Unknown"
    },
    {
        text: "Wake up with determination. Go to bed with satisfaction.",
        author: "Unknown"
    },
    {
        text: "The difference between try and triumph is a little umph.",
        author: "Marvin Phillips"
    },
    {
        text: "Fitness is not about being better than someone else. It's about being better than you used to be.",
        author: "Khloe Kardashian"
    },
    {
        text: "The clock is ticking. Are you becoming the person you want to be?",
        author: "Greg Plitt"
    },
    {
        text: "No pain, no gain. Shut up and train.",
        author: "Unknown"
    },
    {
        text: "The Iron never lies to you. The Iron is the great reference point.",
        author: "Henry Rollins"
    },
    {
        text: "Champions train, losers complain.",
        author: "Unknown"
    },
    {
        text: "Your only limit is you.",
        author: "Unknown"
    },
    {
        text: "Dead last finish is greater than did not finish, which trumps did not start.",
        author: "Unknown"
    },
    {
        text: "Sweat is just fat crying.",
        author: "Unknown"
    },
    {
        text: "The gym is my therapy.",
        author: "Unknown"
    },
    {
        text: "Train insane or remain the same.",
        author: "Unknown"
    },
    {
        text: "Sore today, strong tomorrow.",
        author: "Unknown"
    },
    {
        text: "Making excuses burns zero calories per hour.",
        author: "Unknown"
    },
    {
        text: "Be stronger than your strongest excuse.",
        author: "Unknown"
    }
];

export const getRandomQuote = (): MotivationQuote => {
    const randomIndex = Math.floor(Math.random() * motivationQuotes.length);
    return motivationQuotes[randomIndex];
};
