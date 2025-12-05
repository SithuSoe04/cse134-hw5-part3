const PROJECTS_LOCAL_STORAGE_KEY = 'sithu_soe_local_projects';

const projectsContainer = document.querySelector('.projects');
const statusMessage = document.getElementById('statusMessage');

const buttonsContainer = document.getElementById('loadLocal').parentNode; // Assuming 'loadLocal' is the only button left

buttonsContainer.style.display = 'flex';
buttonsContainer.style.alignItems = 'center';
buttonsContainer.style.flexWrap = 'wrap'; 
buttonsContainer.style.gap = '10px';

const addProjectBtn = document.createElement('button');
addProjectBtn.textContent = '+ Add New Project';
addProjectBtn.style.cssText = `
    margin-left: auto;
    display: none;    
    padding: 0.5rem 1rem;
    background: var(--dark-blue);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.2s ease;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
`;

addProjectBtn.addEventListener('click', showCreateForm);

buttonsContainer.appendChild(addProjectBtn);

function renderProjects(projects) {
    projectsContainer.innerHTML = '';
    
    if (!projects || projects.length === 0) {
        projectsContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--muted);">No projects found.</p>';
        return;
    }

    projects.forEach((project, index) => {
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'position: relative;';
        
        const card = document.createElement('project-card');
        
        card.setAttribute('title', project.title);
        card.setAttribute('role', project.role.startsWith('Role: ') ? project.role : `Role: ${project.role}`); 
        card.setAttribute('image', project.image || '/assets/placeholder.webp');
        card.setAttribute('image-small', project['image-small'] || project.image || '/assets/placeholder-small.webp');
        card.setAttribute('alt', project.alt || project.title);
        card.setAttribute('link', project.link || '#');
        card.setAttribute('link-text', 'View Project');

        if (project.description) {
            if (Array.isArray(project.description)) {
                card.innerHTML = project.description.join(''); 
            } else {
                card.innerHTML = project.description;
            }
        }

        const actionButtons = document.createElement('div');
        actionButtons.style.cssText = 'position: absolute; top: 1rem; right: 1rem; display: flex; gap: 0.5rem; z-index: 5;';
        // Note: editProject and deleteProject now ONLY operate on local storage
        actionButtons.innerHTML = `
            <button onclick="editProject(${index})" style="padding: 0.5rem 1rem; background: var(--dark-blue); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.2s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">Edit</button>
            <button onclick="deleteProject(${index})" style="padding: 0.5rem 1rem; background: #dc2626; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.2s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">Delete</button>
        `;

        wrapper.appendChild(actionButtons);
        wrapper.appendChild(card);
        projectsContainer.appendChild(wrapper);
    });
}

const sampleLocalData = [
  {
    "title": "CSES Website",
    "role": "Full-Stack Developer",
    "image": "/assets/cses-home.webp",
    "image-small": "/assets/cses-home-small.webp",
    "alt": "CSES Home Page",
    "link": "https://csesucsd.com/",
    "description": "A full-stack app for the Computer Science and Engineering Society (CSES). It features event management, member registration, and resource sharing.</p>"
  },
  {
    "title": "TQT Website",
    "role": "Full-Stack Developer",
    "image": "/assets/tqt-home.webp",
    "image-small": "/assets/tqt-home-small.webp",
    "alt": "TQT Home Page",
    "link": "https://tquantt.com/",
    "description": "A full-stack app for Triton Quantitative Trading (TQT). It features a membership platform where students can check into events to track their participation and tier progress. "
  },
  {
    "title": "BURSA Website",
    "role": "Front-End Developer",
    "image": "/assets/bursa-home.webp",
    "image-small": "/assets/bursa-home-small.webp",
    "alt": "BURSA Home Page",
    "link": "https://bursaucsd.github.io/",
    "description": "A full-stack app for the Burmese Students Association (BURSA). It is a simple webpage targeted to promote the club and its events.</p>"
  },
  {
    "title": "GAMED",
    "role": "Front-End Developer",
    "image": "/assets/gamed-home.webp",
    "image-small": "/assets/gamed-home-small.webp",
    "alt": "GAMED Home Page",
    "link": "https://ucsdgamed.onrender.com/",
    "description": "A social platform designed for gamers to connect, form teams, and share experiences across different games and communities.</p>"
  }
];

if (!localStorage.getItem(PROJECTS_LOCAL_STORAGE_KEY)) {
    localStorage.setItem(PROJECTS_LOCAL_STORAGE_KEY, JSON.stringify(sampleLocalData));
} 

document.getElementById('loadLocal').addEventListener('click', () => {
    statusMessage.textContent = 'Loading local data...';
    statusMessage.style.display = 'block';
    addProjectBtn.style.display = 'block'; 

    try {
        const localDataString = localStorage.getItem(PROJECTS_LOCAL_STORAGE_KEY);
        if (localDataString) {
            const projects = JSON.parse(localDataString);
            renderProjects(projects);
            statusMessage.style.display = 'none';
        } else {
            renderProjects([]);
            statusMessage.textContent = 'No local data found.';
            statusMessage.style.display = 'block';
        }
    } catch (error) {
        console.error("Error loading local data:", error);
        projectsContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: red;">Error parsing local storage data.</p>';
        statusMessage.style.display = 'none';
    }
});

function showCreateForm() {
    createModal('Create New Project', {
        title: '',
        role: '',
        image: '',
        'image-small': '',
        alt: '',
        link: '',
        'link-text': 'View Project',
        description: ''
    }, (formData) => {
        let projects = [];
        try {
            projects = JSON.parse(localStorage.getItem(PROJECTS_LOCAL_STORAGE_KEY)) || [];
        } catch (e) {
            projects = [];
        }
        projects.unshift(formData);
        localStorage.setItem(PROJECTS_LOCAL_STORAGE_KEY, JSON.stringify(projects));
        renderProjects(projects);
        showNotification('Project created successfully! (Saved to Local)', 'success');
    });
}

window.editProject = function(index) {
    const projects = JSON.parse(localStorage.getItem(PROJECTS_LOCAL_STORAGE_KEY));
    if(!projects) return;
    
    const project = projects[index];
    
    createModal('Edit Project', project, (formData) => {
        projects[index] = formData;
        localStorage.setItem(PROJECTS_LOCAL_STORAGE_KEY, JSON.stringify(projects));
        renderProjects(projects);
        showNotification('Project updated successfully!', 'success');
    });
};

window.deleteProject = function(index) {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
        return;
    }
    
    const projects = JSON.parse(localStorage.getItem(PROJECTS_LOCAL_STORAGE_KEY));
    const deletedTitle = projects[index].title;
    projects.splice(index, 1);
    localStorage.setItem(PROJECTS_LOCAL_STORAGE_KEY, JSON.stringify(projects));
    renderProjects(projects);
    showNotification(`Project "${deletedTitle}" deleted successfully!`, 'success');
};

function createModal(title, initialData, onSave) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); z-index: 5; display: flex; align-items: center; justify-content: center; padding: 2rem;';
    
    const modal = document.createElement('div');
    modal.style.cssText = 'background: var(--card-bg); border-radius: var(--radius); padding: 2rem; max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3);';
    
    modal.innerHTML = `
        <h2 style="color: var(--dark-blue); margin-bottom: 1.5rem;">${title}</h2>
        <form id="projectForm">
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Title *</label>
                <input type="text" id="formTitle" required value="${initialData.title || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off">
            </div>
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Role *</label>
                <input type="text" id="formRole" required value="${initialData.role || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off">
            </div>
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Image URL</label>
                <input type="text" id="formImage" value="${initialData.image || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off">
            </div>
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Small Image URL</label>
                <input type="text" id="formImageSmall" value="${initialData['image-small'] || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off">
            </div>
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Alt Text</label>
                <input type="text" id="formAlt" value="${initialData.alt || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off" autocomplete="off">
            </div>
            <div style="margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Link</label>
                <input type="url" id="formLink" value="${initialData.link || ''}" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem;" autocomplete="off">
            </div>
     
            <div style="margin-bottom: 1.5rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--dark-blue);">Description *</label>
                <textarea id="formDescription" required rows="8" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 0.5rem; font-size: 1rem; font-family: monospace;" autocomplete="off">${initialData.description || ''}</textarea>
            </div>
            <div style="display: flex; gap: 1rem;">
                <button type="submit" style="flex: 1; padding: 0.75rem; background: var(--dark-blue); color: white; border: none; border-radius: 0.5rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease;">Save</button>
                <button type="button" id="cancelBtn" style="flex: 1; padding: 0.75rem; background: var(--muted); color: white; border: none; border-radius: 0.5rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease;">Cancel</button>
            </div>
        </form>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    const form = modal.querySelector('#projectForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            title: document.getElementById('formTitle').value,
            role: document.getElementById('formRole').value,
            image: document.getElementById('formImage').value || '/assets/placeholder.webp',
            'image-small': document.getElementById('formImageSmall').value || document.getElementById('formImage').value || '/assets/placeholder-small.webp',
            alt: document.getElementById('formAlt').value || document.getElementById('formTitle').value,
            link: document.getElementById('formLink').value || '#',
            'link-text': 'View Project',
            description: document.getElementById('formDescription').value
        };
        onSave(formData);
        overlay.remove();
    });
    
    modal.querySelector('#cancelBtn').addEventListener('click', () => {
        overlay.remove();
    });
    
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.remove();
        }
    });
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `position: fixed; top: 2rem; right: 2rem; padding: 1rem 1.5rem; background: ${type === 'success' ? '#16a34a' : '#dc2626'}; color: white; border-radius: 0.5rem; box-shadow: 0 4px 12px rgba(0,0,0,0.3); z-index: 5; font-weight: 600; animation: slideIn 0.3s ease;`;
    notification.textContent = message;
    
    const style = document.createElement('style');
    style.textContent = '@keyframes slideIn { from { transform: translateX(400px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }';
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}