document.addEventListener('DOMContentLoaded', () => {
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
        const userData = JSON.parse(localStorage.getItem(currentUser));
        if (userData) {
            // Update username
            const usernameElement = document.getElementById('username');
            usernameElement.textContent = currentUser;

            // Update avatar
            const userAvatar = document.getElementById('userAvatar');
            userAvatar.src = userData.avatar;
        }
    }

    const logoutIcon = document.getElementById('logout');
    logoutIcon.addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn đăng xuất không?')) {
          sessionStorage.removeItem('currentUser');
          window.location.href = 'form.html';
      }
    });
});

// Khai báo biến toàn cục
let player;
let progressInterval;
let currentSongIndex = 0;

// Danh sách bài hát mẫu với thông tin bài hát và videoId từ YouTube
const songs = [
  { title: "Falls In Luv", artist: "Côngg", videoId: "01aIUNY-Lp0", imageUrl: "https://i.pinimg.com/736x/3a/c5/ba/3ac5ba444aafa87100ce41e8093bac0b.jpg" },
  { title: "Trốn Khỏi Thành Phố", artist: "hunti.", videoId: "pRXEfO-KYZE", imageUrl: "https://i.pinimg.com/564x/7b/fc/ad/7bfcad8c89a28f48e383b8f0361bb5f8.jpg" },
  { title: "Áng Mây", artist: "Vic ft. Tibicon", videoId: "xiV-t-bxGCc", imageUrl: "https://i.pinimg.com/564x/a6/0a/aa/a60aaaa48e4b69fe9af18a6bcfc4f0f0.jpg" },
  { title: "Phía Cuối Con Đường", artist: "Tibicon ft. Vic", videoId: "heQXGMHuJU8", imageUrl: "https://i.pinimg.com/564x/f6/05/d6/f605d6ffd205409ecd71379017fe078f.jpg" },
  { title: "Vì Em Đó", artist: "Hades", videoId: "l3vDD0sNCYo", imageUrl: "https://i.pinimg.com/736x/c5/e2/03/c5e203e5653990c410a6717a63a8ef4c.jpg" },
  { title: "Chặng Cuối Thu", artist: "Vân Anh ft. Thanh", videoId: "Zw0mwaAKqHo", imageUrl: "https://i.pinimg.com/564x/d6/99/a6/d699a65785f132e035539abf5b3d440f.jpg" },
  { title: "Không Giờ", artist: "Hades", videoId: "1LYrrK1RuXY", imageUrl: "https://i.pinimg.com/564x/2e/99/f4/2e99f4c909bf8d11afe40e16bda587e5.jpg" },
];

// Khi YouTube API sẵn sàng
function onYouTubeIframeAPIReady() {
  player = new YT.Player('youtube-player', {
    height: '0', // Ẩn video, chỉ phát âm thanh
    width: '0',
    videoId: songs[currentSongIndex].videoId, // ID video mặc định
    playerVars: {
      autoplay: 0,
      controls: 0,
      rel: 0,
      showinfo: 0,
      fs: 0,
      modestbranding: 1
    },
    events: {
      'onReady': onPlayerReady,
      'onStateChange': onPlayerStateChange
    }
  });
}

// Khi player sẵn sàng
function onPlayerReady(event) {
  // Có thể thêm logic khởi tạo nếu cần
}

// Xử lý thay đổi trạng thái của player
function onPlayerStateChange(event) {
  const playButton = document.querySelector('.music-player .player-actions .buttons .play-button');
  if (event.data === YT.PlayerState.PLAYING) {
    const duration = player.getDuration();
    document.querySelector('.total-time').textContent = formatTime(duration);
    startProgressUpdate();
    playButton.classList.remove('bxs-right-arrow');
    playButton.classList.add('bxs-pause');
  } else if (event.data === YT.PlayerState.PAUSED) {
    stopProgressUpdate();
    playButton.classList.remove('bxs-pause');
    playButton.classList.add('bxs-right-arrow');
  } else if (event.data === YT.PlayerState.ENDED) {
    stopProgressUpdate();
    playButton.classList.remove('bxs-pause');
    playButton.classList.add('bxs-right-arrow');
    nextSong(); // Chuyển bài tiếp theo khi kết thúc
  }
}

// Render danh sách bài hát
function renderSongList() {
  const musicList = document.querySelector('.music-list .items');
  musicList.innerHTML = ''; // Xóa nội dung cũ
  songs.forEach((song, index) => {
    const item = document.createElement('div');
    item.className = 'item';
    item.setAttribute('data-video-id', song.videoId);
    item.innerHTML = `
      <div class="info">
        <p>${String(index + 1).padStart(2, '0')}</p>
        <img src="${song.imageUrl}" alt="">
        <div class="details">
          <h5>${song.title}</h5>
          <p>${song.artist}</p>
        </div>
      </div>
      <div class="actions">
        <p>00:00</p>
        <div class="icon">
          <i class='bx bxs-right-arrow'></i>
        </div>
        <i class='bx bxs-plus-square'></i>
      </div>
    `;
    musicList.appendChild(item);
  });

  // Thêm sự kiện click cho các nút play trong danh sách
  document.querySelectorAll('.music-list .items .item .icon').forEach((playIcon, index) => {
    playIcon.addEventListener('click', () => {
      currentSongIndex = index;
      playSong();
    });
  });
}

// Phát bài hát
function playSong() {
  const song = songs[currentSongIndex];
  document.querySelector('.music-player .song-info img').src = song.imageUrl;
  document.querySelector('.music-player .description h3').textContent = song.title;
  document.querySelector('.music-player .description h5').textContent = song.artist;
  document.querySelector('.music-player .description p').textContent = 'Top Songs';
  player.loadVideoById(song.videoId);
  // Đánh dấu bài đang phát
  document.querySelectorAll('.music-list .items .item').forEach(i => i.classList.remove('playing'));
  document.querySelectorAll('.music-list .items .item')[currentSongIndex].classList.add('playing');
}

// Nút Play/Pause trong music player
const playButton = document.querySelector('.music-player .player-actions .buttons .play-button');
playButton.addEventListener('click', () => {
  if (player.getPlayerState() === YT.PlayerState.PLAYING) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
});

// Nút Next và Previous
const nextButton = document.querySelector('.music-player .player-actions .buttons .bx-last-page');
const prevButton = document.querySelector('.music-player .player-actions .buttons .bx-first-page');

nextButton.addEventListener('click', nextSong);
prevButton.addEventListener('click', prevSong);

function nextSong() {
  currentSongIndex = (currentSongIndex + 1) % songs.length;
  playSong();
}

function prevSong() {
  currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
  playSong();
}

// Cập nhật thanh tiến trình
const activeLine = document.querySelector('.active-line');
const deactiveLine = document.querySelector('.deactive-line');
const currentTimeElem = document.querySelector('.current-time');

function startProgressUpdate() {
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = setInterval(() => {
    const currentTime = player.getCurrentTime();
    const duration = player.getDuration();
    if (duration > 0) {
      const progressPercent = (currentTime / duration) * 100;
      activeLine.style.flex = `0 0 ${progressPercent}%`;
      deactiveLine.style.flex = `0 0 ${100 - progressPercent}%`;
      currentTimeElem.textContent = formatTime(currentTime);
    }
  }, 1000);
}

function stopProgressUpdate() {
  if (progressInterval) clearInterval(progressInterval);
}

// Tua bài hát khi nhấp vào thanh tiến trình
const progressBar = document.querySelector('.progress-bar');
progressBar.addEventListener('click', (event) => {
  const rect = progressBar.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const width = rect.width;
  const percent = clickX / width;
  const duration = player.getDuration();
  const seekTime = percent * duration;
  player.seekTo(seekTime);
});

// Định dạng thời gian
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return minutes + ':' + (secs < 10 ? '0' + secs : secs);
}

// Khởi tạo ứng dụng
function init() {
  renderSongList();
  playSong(); // Phát bài hát đầu tiên
}

// Chạy khi trang tải xong
window.addEventListener('load', init);

function preventBack() {
  window.history.forward();
}
setTimeout("preventBack()", 0);
window.onunload = function () {
  null
};