
// Audio utilities for managing game sounds
let backgroundMusic: HTMLAudioElement | null = null;
let isMusicEnabled = true;
let isSoundEnabled = true;

try {
  const storedSoundPref = localStorage.getItem('soundEnabled');
  if (storedSoundPref !== null) {
    isSoundEnabled = storedSoundPref === 'true';
  }
} catch (error) {
  console.log('Error accessing localStorage for soundEnabled:', error);
}
// Check local storage for user preferences
try {
  const storedPreference = localStorage.getItem('musicEnabled');
  if (storedPreference !== null) {
    isMusicEnabled = storedPreference === 'true';
  }
} catch (error) {
  console.log('Error accessing localStorage:', error);
}

// Function to check if audio is supported in the current environment
const isAudioSupported = (): boolean => {
  try {
    const audio = new Audio();
    // If we can create an Audio object and it has a play method, audio is likely supported
    return typeof audio.play === 'function';
  } catch (e) {
    console.log('Audio not supported in this environment');
    return false;
  }
};

export const playClickSound = () => {
  if (!isAudioSupported() || !isSoundEnabled) {
    return;
  }
  try {
    const audio = new Audio('/sounds/click.mp3');
    audio.volume = 0.5;
    audio.play().catch(error => {
      console.log('Click sound play error:', error);
    });
  } catch (error) {
    console.log('Error playing click sound:', error);
  }
};

export const playTouchSound = playClickSound;

export const setSoundEnabled = (enabled: boolean) => {
  isSoundEnabled = enabled;
  try {
    localStorage.setItem('soundEnabled', enabled.toString());
  } catch (error) {
    console.log('Error saving soundEnabled to localStorage:', error);
  }
};

export const startBackgroundMusic = () => {
  if (!isAudioSupported() || !isMusicEnabled) {
    console.log('Background music skipped - either disabled or not supported');
    return;
  }
  
  try {
    if (!backgroundMusic) {
      backgroundMusic = new Audio('/sounds/background-music.mp3');
      backgroundMusic.loop = true;
      backgroundMusic.volume = 0.2;
    }

    // Only attempt to play if not already playing
    if (backgroundMusic.paused) {
      const playPromise = backgroundMusic.play();
      
      if (playPromise) {
        playPromise.catch(error => {
          console.log('Music play error:', error);
          // Don't throw the error further up the stack
        });
      }
    }
  } catch (error) {
    console.log('Error starting background music:', error);
    // Don't throw the error further up the stack
  }
};

export const stopBackgroundMusic = () => {
  if (!backgroundMusic) return;
  
  try {
    if (!backgroundMusic.paused) {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
    }
  } catch (error) {
    console.log('Error stopping background music:', error);
  }
};

// Updated to accept an optional newState parameter
export const toggleBackgroundMusic = (newState?: boolean) => {
  try {
    // If newState is provided, use it, otherwise toggle the current state
    if (newState !== undefined) {
      isMusicEnabled = newState;
    } else {
      isMusicEnabled = !isMusicEnabled;
    }
    
    // Save preference to localStorage
    localStorage.setItem('musicEnabled', isMusicEnabled.toString());
    
    if (isMusicEnabled) {
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
    }
    
    return isMusicEnabled;
  } catch (error) {
    console.log('Error toggling background music:', error);
    return isMusicEnabled;
  }
};

export const resumeBackgroundMusic = () => {
  if (!isAudioSupported() || !isMusicEnabled || !backgroundMusic) {
    return;
  }
  
  try {
    if (backgroundMusic.paused) {
      backgroundMusic.play().catch(error => {
        console.log('Music error on resume:', error);
      });
    }
  } catch (error) {
    console.log('Error resuming background music:', error);
  }
};

export const isMusicPlaying = (): boolean => {
  try {
    return !!backgroundMusic && !backgroundMusic.paused;
  } catch (error) {
    console.log('Error checking if music is playing:', error);
    return false;
  }
};

export const getMusicEnabledState = (): boolean => {
  return isMusicEnabled;
};
