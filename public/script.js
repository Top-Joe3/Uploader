const modal = document.getElementById("folderModal");
const openBtn = document.getElementById("openModal");
const closeBtn = document.getElementById("closeModal");

openBtn.addEventListener("click", () => {
  modal.style.display = "block";
});

closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
});


window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

const editModal = document.getElementById("editModal");
const closeEditModal = document.getElementById("closeEditModal");
const editForm = document.getElementById("editForm");
const editInput = document.getElementById("editFolderName");

const editButtons = document.querySelectorAll(".editModalBtn");

editButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.id;
    const name = btn.dataset.name;

   
    editInput.value = name;

    
    editForm.action = `/folders/${id}/edit`;

    
    editModal.style.display = "block";
  });
});

closeEditModal.addEventListener("click", () => {
  editModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === editModal) {
    editModal.style.display = "none";
  }
});


const shareModal = document.getElementById("shareModal");
const closeShareModal = document.getElementById("closeShareModal");
const shareLinkInput = document.getElementById("shareLink");
const copyShareBtn = document.getElementById("copyShareBtn");
const shareFolderName = document.getElementById("shareFolderName");


const shareButtons = document.querySelectorAll(".shareBtn");
shareButtons.forEach((button) => {
  button.addEventListener("click", function () {
    const folderId = this.getAttribute("data-id");
    const folderName = this.getAttribute("data-name");

    
    const shareUrl = `${window.location.origin}/folders/${folderId}/view`;

    shareLinkInput.value = shareUrl;
    shareFolderName.textContent = folderName;
    shareModal.classList.add("show");
  });
});


if (closeShareModal) {
  closeShareModal.addEventListener("click", () => {
    shareModal.classList.remove("show");
  });
}


if (copyShareBtn) {
  copyShareBtn.addEventListener("click", () => {
    shareLinkInput.select();
    document.execCommand("copy");

   
    const originalText = copyShareBtn.textContent;
    copyShareBtn.textContent = "Copied!";
    setTimeout(() => {
      copyShareBtn.textContent = originalText;
    }, 2000);
  });
}


window.addEventListener("click", (event) => {
  if (event.target === shareModal) {
    shareModal.classList.remove("show");
  }
});
