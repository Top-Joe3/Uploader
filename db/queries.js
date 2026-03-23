const prisma = require("../lib/prisma");

async function addUser(username, hashedPassword) {
  await prisma.user.create({
    data: { username: username, password: hashedPassword },
  });
}

async function getFolders() {
  return await prisma.folder.findMany({});
}
async function createFolder(name, id) {
  await prisma.folder.create({
    data: { name, userId: id },
  });
}

async function deleteFolder(folderId) {
  const deleteFiles = prisma.file.deleteMany({
    where: { folderId: folderId },
  });
  const deleteFolder = prisma.folder.delete({
    where: {
      id: folderId,
    },
  });

  const transaction = await prisma.$transaction([deleteFiles, deleteFolder]);
}

async function updateFolder(id, name) {
  await prisma.folder.update({
    where: { id: id },
    data: { name: name },
  });
}

async function getFiles(id) {
  return await prisma.file.findMany({
    where: { folderId: id },
  });
}

async function addFile(
  id,
  url,
  publicId,
  originalname,
  filename,
  size,
  userId,
) {
  return await prisma.file.create({
    data: {
      url,
      publicId,
      folderId: id,
      userId,
      originalName: originalname,
      multerName: filename,
      size,
    },
  });
}

async function getFile(id) {
  return await prisma.file.findUnique({
    where: {
      id,
    },
  });
}

async function deleteFile(id){
    return await prisma.file.delete({
        where: {id,}
    })
}

module.exports = {
  addUser,
  getFolders,
  createFolder,
  deleteFolder,
  updateFolder,
  getFiles,
  addFile,
  getFile,
  deleteFile,
};
