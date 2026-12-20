const defaultImages = [
    "/uploads/img/default1.jpeg",
    "/uploads/img/default2.jpeg",
    "/uploads/img/default3.jpeg",
    "/uploads/img/default4.jpeg",
    "/uploads/img/default5.jpeg"
];

export const getRandomImage = () => {
    const randomIndex = Math.floor(Math.random() * defaultImages.length);
    return defaultImages[randomIndex];
};
