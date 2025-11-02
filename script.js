const catBreeds = [
    "Persian", "Maine Coon", "British Shorthair", "Ragdoll", "Bengal", 
    "Siamese", "Russian Blue", "Scottish Fold", "Sphynx", "Abyssinian", 
    "Norwegian Forest", "Munchkin", "Oriental", "Birman", "Exotic Shorthair"
];

const catPersonalities = [
    "Playful & Energetic", "Calm & Gentle", "Curious Explorer", "Cuddly Companion", 
    "Independent Spirit", "Social Butterfly", "Mischievous Troublemaker", "Zen Master", 
    "Adventure Seeker", "Couch Potato", "Chatty Friend", "Silent Observer"
];

let state = {
    cats: [],
    currentIndex: 0,
    likedCats: [],
    currentStreak: 0,
    bestStreak: 0,
    viewedCount: 0,
    isDragging: false,
    startX: 0,
    currentX: 0,
    dragOffset: 0
};

const loadingScreen = document.getElementById('loadingScreen');
const app = document.getElementById('app');
const summaryPage = document.getElementById('summaryPage');
const cardsContainer = document.getElementById('cardsContainer');
const likedCount = document.getElementById('likedCount');
const currentStreak = document.getElementById('currentStreak');
const bestStreak = document.getElementById('bestStreak');
const streakFire = document.getElementById('streakFire');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const dislikeBtn = document.getElementById('dislikeBtn');
const likeBtn = document.getElementById('likeBtn');
const infoBtn = document.getElementById('infoBtn');
const infoBar = document.getElementById('infoBar');
const breedInfo = document.getElementById('breedInfo');
const personalityInfo = document.getElementById('personalityInfo');
const streakMessage = document.getElementById('streakMessage');
const streakCount = document.getElementById('streakCount');
const floatingHearts = document.getElementById('floatingHearts');
const catModal = document.getElementById('catModal');
const modalBreed = document.getElementById('modalBreed');
const modalPersonality = document.getElementById('modalPersonality');
const modalImage = document.getElementById('modalImage');
const modalDescription = document.getElementById('modalDescription');
const closeModal = document.getElementById('closeModal');
const modalDislike = document.getElementById('modalDislike');
const modalLike = document.getElementById('modalLike');
const summaryViewed = document.getElementById('summaryViewed');
const summaryLoved = document.getElementById('summaryLoved');
const summaryMatchRate = document.getElementById('summaryMatchRate');
const summaryBestStreak = document.getElementById('summaryBestStreak');
const personalityAnalysis = document.getElementById('personalityAnalysis');
const analysisTitle = document.getElementById('analysisTitle');
const analysisDescription = document.getElementById('analysisDescription');
const likedCatsGrid = document.getElementById('likedCatsGrid');
const restartBtn = document.getElementById('restartBtn');

function init() {
    generateCats();
    createFloatingHearts();
    
    setTimeout(() => {
        loadingScreen.classList.add('opacity-0');
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            app.classList.remove('hidden');
            renderCurrentCat();
        }, 500);
    }, 2000);
    
    dislikeBtn.addEventListener('click', () => handleSwipe('left'));
    likeBtn.addEventListener('click', () => handleSwipe('right'));
    infoBtn.addEventListener('click', showCatDetails);
    closeModal.addEventListener('click', () => catModal.classList.add('hidden'));
    modalDislike.addEventListener('click', () => {
        catModal.classList.add('hidden');
        handleSwipe('left');
    });
    modalLike.addEventListener('click', () => {
        catModal.classList.add('hidden');
        handleSwipe('right');
    });
    restartBtn.addEventListener('click', restartApp);
    
    cardsContainer.addEventListener('touchstart', handleTouchStart, { passive: false });
    cardsContainer.addEventListener('touchmove', handleTouchMove, { passive: false });
    cardsContainer.addEventListener('touchend', handleTouchEnd);
    
    cardsContainer.addEventListener('mousedown', handleMouseDown);
    cardsContainer.addEventListener('mousemove', handleMouseMove);
    cardsContainer.addEventListener('mouseup', handleMouseUp);
    cardsContainer.addEventListener('mouseleave', handleMouseUp);
}

function generateCats() {
    state.cats = [];
    
    const catIds = Array.from({length: 25}, (_, i) => i + 1);
    
    for (let i = catIds.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [catIds[i], catIds[j]] = [catIds[j], catIds[i]];
    }
    
    for (let i = 0; i < 25; i++) {
        const breed = catBreeds[Math.floor(Math.random() * catBreeds.length)];
        const personality = catPersonalities[Math.floor(Math.random() * catPersonalities.length)];
        
        const imageUrls = [
            `https://cataas.com/cat?${catIds[i]}`,
            `https://cataas.com/cat/cute?${catIds[i]}`,
            `https://cataas.com/cat/says/hello?${catIds[i]}`,
            `https://cataas.com/cat/gif?${catIds[i]}`
        ];
        
        const randomImageUrl = imageUrls[Math.floor(Math.random() * imageUrls.length)];
        
        state.cats.push({
            id: catIds[i],
            breed: breed,
            personality: personality,
            imageUrl: randomImageUrl,
            liked: null
        });
    }
}

function createFloatingHearts() {
    for (let i = 0; i < 15; i++) {
        const paw = document.createElement('div');
        paw.className = 'floating-paw';
        
        paw.innerHTML = '<i class="fas fa-paw"></i>';
        
        paw.style.left = `${Math.random() * 100}%`;
        paw.style.top = `${Math.random() * 100}%`;
        paw.style.fontSize = `${Math.random() * 20 + 15}px`;
        paw.style.animationDelay = `${Math.random() * 5}s`;
        
        paw.classList.add('text-pink-300');
        
        floatingHearts.appendChild(paw);
    }
}

function renderCurrentCat() {
    if (state.currentIndex >= state.cats.length) {
        showSummary();
        return;
    }
    
    const cat = state.cats[state.currentIndex];
    
    cardsContainer.innerHTML = '';
    
    const card = document.createElement('div');
    card.className = 'cat-card absolute w-full h-full bg-white rounded-2xl shadow-xl overflow-hidden';
    card.dataset.catId = cat.id;
    
    card.innerHTML = `
        <div class="w-full h-4/5 bg-gray-200 relative">
            <img src="${cat.imageUrl}" alt="${cat.breed}" class="w-full h-full object-cover cat-image" onerror="this.src='https://placekitten.com/400/500?image=${cat.id}'">
            <div class="absolute top-4 right-4 bg-white bg-opacity-80 rounded-full w-10 h-10 flex items-center justify-center cursor-pointer info-button">
                <i class="fas fa-info text-purple-500"></i>
            </div>
        </div>
        <div class="p-4">
            <h3 class="text-xl font-bold text-gray-800">${cat.breed}</h3>
            <p class="text-gray-600">${cat.personality}</p>
        </div>
        <div class="absolute top-4 left-4 bg-green-500 text-white font-bold py-1 px-3 rounded-full opacity-0 transition-opacity swipe-indicator like-indicator">
            LOVE
        </div>
        <div class="absolute top-4 right-4 bg-red-500 text-white font-bold py-1 px-3 rounded-full opacity-0 transition-opacity swipe-indicator dislike-indicator">
            PASS
        </div>
    `;
    
    card.querySelector('.info-button').addEventListener('click', showCatDetails);
    
    cardsContainer.appendChild(card);
    
    breedInfo.textContent = cat.breed;
    personalityInfo.textContent = cat.personality;
    
    const progress = ((state.viewedCount) / state.cats.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${state.viewedCount}/${state.cats.length} cats viewed`;
}

function handleSwipe(direction) {
    if (state.currentIndex >= state.cats.length) return;
    
    const card = document.querySelector('.cat-card');
    const cat = state.cats[state.currentIndex];
    
    cat.liked = direction === 'right';
    
    if (direction === 'right') {
        card.classList.add('swipe-right');
        state.likedCats.push(cat);
        state.currentStreak++;
        
        if (state.currentStreak > state.bestStreak) {
            state.bestStreak = state.currentStreak;
        }
        
        if (state.currentStreak > 0 && state.currentStreak % 3 === 0) {
            streakCount.textContent = state.currentStreak;
            streakMessage.classList.remove('hidden');
            streakFire.classList.remove('hidden');
            
            setTimeout(() => {
                streakMessage.classList.add('hidden');
            }, 3000);
        }
    } else {
        card.classList.add('swipe-left');
        state.currentStreak = 0;
        streakFire.classList.add('hidden');
    }
    
    state.viewedCount++;
    likedCount.textContent = state.likedCats.length;
    currentStreak.textContent = state.currentStreak;
    bestStreak.textContent = state.bestStreak;
    
    setTimeout(() => {
        state.currentIndex++;
        renderCurrentCat();
    }, 300);
}

function showCatDetails() {
    if (state.currentIndex >= state.cats.length) return;
    
    const cat = state.cats[state.currentIndex];
    modalBreed.textContent = cat.breed;
    modalPersonality.textContent = cat.personality;
    modalImage.src = cat.imageUrl;
    modalImage.onerror = function() {
        this.src = `https://placekitten.com/400/500?image=${cat.id}`;
    };
    modalDescription.textContent = `The ${cat.breed} is known for being ${cat.personality.toLowerCase()}. This breed makes a wonderful companion for the right household.`;
    
    catModal.classList.remove('hidden');
}

function showSummary() {
    app.classList.add('hidden');
    summaryPage.classList.remove('hidden');
    
    const matchRate = Math.round((state.likedCats.length / state.cats.length) * 100);
    
    summaryViewed.textContent = state.cats.length;
    summaryLoved.textContent = state.likedCats.length;
    summaryMatchRate.textContent = `${matchRate}%`;
    summaryBestStreak.textContent = state.bestStreak;
    
    let title, description;
    if (matchRate >= 80) {
        title = "Cat Enthusiast! 😻";
        description = "You absolutely love cats! Almost every kitty wins your heart.";
    } else if (matchRate >= 60) {
        title = "Cat Lover! 😸";
        description = "You have a big heart for felines! Most cats capture your affection.";
    } else if (matchRate >= 40) {
        title = "Selective Cat Parent! 🤔";
        description = "You know what you like in a cat companion. You're selective but open-minded.";
    } else if (matchRate >= 20) {
        title = "Picky Cat Critic! 😼";
        description = "You have high standards for your feline friends. Only the best will do!";
    } else {
        title = "Hard to Please! 😾";
        description = "You're very particular about cats. It takes a special kitty to win you over!";
    }
    
    analysisTitle.textContent = title;
    analysisDescription.textContent = description;
    
    likedCatsGrid.innerHTML = '';
    state.likedCats.forEach(cat => {
        const catCard = document.createElement('div');
        catCard.className = 'bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer';
        catCard.addEventListener('click', () => showLikedCatDetails(cat));
        
        catCard.innerHTML = `
            <img src="${cat.imageUrl}" alt="${cat.breed}" class="w-full h-48 object-cover" onerror="this.src='https://placekitten.com/400/500?image=${cat.id}'">
            <div class="p-4">
                <h3 class="font-bold text-lg text-gray-800">${cat.breed}</h3>
                <p class="text-gray-600">${cat.personality}</p>
            </div>
        `;
        
        likedCatsGrid.appendChild(catCard);
    });
}

function showLikedCatDetails(cat) {
    modalBreed.textContent = cat.breed;
    modalPersonality.textContent = cat.personality;
    modalImage.src = cat.imageUrl;
    modalImage.onerror = function() {
        this.src = `https://placekitten.com/400/500?image=${cat.id}`;
    };
    modalDescription.textContent = `The ${cat.breed} is known for being ${cat.personality.toLowerCase()}. This was one of your favorite cats!`;
    
    modalDislike.classList.add('hidden');
    modalLike.classList.add('hidden');
    
    catModal.classList.remove('hidden');
    
    const resetButtons = () => {
        modalDislike.classList.remove('hidden');
        modalLike.classList.remove('hidden');
        closeModal.removeEventListener('click', resetButtons);
    };
    
    closeModal.addEventListener('click', resetButtons);
}

function restartApp() {
    state = {
        cats: [],
        currentIndex: 0,
        likedCats: [],
        currentStreak: 0,
        bestStreak: 0,
        viewedCount: 0,
        isDragging: false,
        startX: 0,
        currentX: 0,
        dragOffset: 0
    };
    
    summaryPage.classList.add('hidden');
    generateCats();
    renderCurrentCat();
    app.classList.remove('hidden');
    
    likedCount.textContent = '0';
    currentStreak.textContent = '0';
    bestStreak.textContent = '0';
    streakFire.classList.add('hidden');
    progressBar.style.width = '0%';
    progressText.textContent = '0/25 cats viewed';
}

function handleTouchStart(e) {
    if (state.currentIndex >= state.cats.length) return;
    
    const touch = e.touches[0];
    state.isDragging = true;
    state.startX = touch.clientX;
    state.currentX = state.startX;
    
    e.preventDefault();
}

function handleTouchMove(e) {
    if (!state.isDragging || state.currentIndex >= state.cats.length) return;
    
    const touch = e.touches[0];
    state.currentX = touch.clientX;
    state.dragOffset = state.currentX - state.startX;
    
    updateCardPosition();
    
    e.preventDefault();
}

function handleTouchEnd() {
    if (!state.isDragging || state.currentIndex >= state.cats.length) return;
    
    state.isDragging = false;
    
    const threshold = 100;
    if (Math.abs(state.dragOffset) > threshold) {
        if (state.dragOffset > 0) {
            handleSwipe('right');
        } else {
            handleSwipe('left');
        }
    } else {
        resetCardPosition();
    }
}

function handleMouseDown(e) {
    if (state.currentIndex >= state.cats.length) return;
    
    state.isDragging = true;
    state.startX = e.clientX;
    state.currentX = state.startX;
    
    e.preventDefault();
}

function handleMouseMove(e) {
    if (!state.isDragging || state.currentIndex >= state.cats.length) return;
    
    state.currentX = e.clientX;
    state.dragOffset = state.currentX - state.startX;
    
    updateCardPosition();
}

function handleMouseUp() {
    if (!state.isDragging || state.currentIndex >= state.cats.length) return;
    
    state.isDragging = false;
    
    const threshold = 100;
    if (Math.abs(state.dragOffset) > threshold) {
        if (state.dragOffset > 0) {
            handleSwipe('right');
        } else {
            handleSwipe('left');
        }
    } else {
        resetCardPosition();
    }
}

function updateCardPosition() {
    const card = document.querySelector('.cat-card');
    if (!card) return;
    
    const rotate = state.dragOffset * 0.1;
    card.style.transform = `translateX(${state.dragOffset}px) rotate(${rotate}deg)`;
    
    const likeIndicator = card.querySelector('.like-indicator');
    const dislikeIndicator = card.querySelector('.dislike-indicator');
    
    if (state.dragOffset > 50) {
        likeIndicator.style.opacity = Math.min(state.dragOffset / 100, 1);
        dislikeIndicator.style.opacity = 0;
    } else if (state.dragOffset < -50) {
        dislikeIndicator.style.opacity = Math.min(Math.abs(state.dragOffset) / 100, 1);
        likeIndicator.style.opacity = 0;
    } else {
        likeIndicator.style.opacity = 0;
        dislikeIndicator.style.opacity = 0;
    }
}

function resetCardPosition() {
    const card = document.querySelector('.cat-card');
    if (!card) return;
    
    card.style.transform = 'translateX(0) rotate(0deg)';
    
    const likeIndicator = card.querySelector('.like-indicator');
    const dislikeIndicator = card.querySelector('.dislike-indicator');
    likeIndicator.style.opacity = 0;
    dislikeIndicator.style.opacity = 0;
    
    state.dragOffset = 0;
}

window.addEventListener('DOMContentLoaded', init);