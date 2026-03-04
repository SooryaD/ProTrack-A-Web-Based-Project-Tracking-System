import JsonModel from './JsonModel.js';

class Project extends JsonModel {
    static collectionName = 'projects';

    constructor(data) {
        super(data);
        if (!this.history) this.history = [];
        if (!this.status) this.status = 'TITLE_PENDING';
    }
}

export default Project;
