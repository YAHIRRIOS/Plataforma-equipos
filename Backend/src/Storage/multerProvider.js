import { IStorageProvider } from './IStorageProvider.js'


export class MulterProvider extends IStorageProvider {
    constructor(folder = 'img', { isPrivate = false } = {}) {
        super()
        this.folder = folder
        this.isPrivate = isPrivate
    }

    async upload(file) {
        if (!file) throw new Error('No hay ningun archivo')
        return {
            url: this.isPrivate ? null : `/uploads/${this.folder}/${file.filename}`,
            filename: file.filename,
            path: file.path,
            size: file.size,
            mimetype: file.mimetype,
            provider: 'multer',
            isPrivate: this.isPrivate
        }
    }
}