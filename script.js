function signup() {
    let user = document.getElementById("signupUser").value;
    let email = document.getElementById("signupEmail").value;
    let pass = document.getElementById("signupPass").value;

    if (!user || !email || !pass) {
        alert("Fill all fields");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    users.push({ user, email, pass });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Signup Successful ✅");
}

// ================= LOGIN =================
function login() {
    let userInput = document.getElementById("loginUser").value;
    let passInput = document.getElementById("loginPass").value;

    if (!userInput || !passInput) {
        alert("Enter username & password");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let found = users.find(u => u.user === userInput && u.pass === passInput);

    if (found) {
        localStorage.setItem("loggedInUser", found.user);
        localStorage.setItem("loggedInEmail", found.email);

        window.location.href = "dashboard.html";
    } else {
        alert("Invalid Credentials ❌");
    }
}

// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("loggedInEmail");

    window.location.href = "index.html";
}

function showLogin() {
    document.getElementById("signupForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("formTitle").innerText = "Login";
}

function showSignup() {
    document.getElementById("signupForm").style.display = "block";
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("formTitle").innerText = "Signup";
}

// ================= ADD POST =================
function addPost() {
    let title = document.getElementById("title").value;
    let category = document.getElementById("category").value.toLowerCase();
    let content = document.getElementById("content").value;
    let imageInput = document.getElementById("imageInput");

    let posts = JSON.parse(localStorage.getItem("posts")) || [];

    let reader = new FileReader();

    reader.onload = function () {
        let newPost = {
            title: title,
            category: category,
            content: content,
            image: reader.result,

            // ✅ ADD THIS
            date: new Date().toLocaleString()
        };

        posts.push(newPost);
        localStorage.setItem("posts", JSON.stringify(posts));

        alert("Blog Created Successfully!");
    };

    if (imageInput.files[0]) {
        reader.readAsDataURL(imageInput.files[0]);
    }
}

// ================= LOAD POSTS =================
function loadPosts(type) {

    let posts = JSON.parse(localStorage.getItem("posts")) || [];
    let currentUser = localStorage.getItem("loggedInUser");

    // ================= EDIT =================
    if (type === "edit") {

        let div = document.getElementById("editPosts");
        if (!div) return;

        div.innerHTML = "";

        posts.forEach((p, i) => {

            // ✅ ONLY YOUR POSTS (correct way)
            if (p.user === currentUser) {

                div.innerHTML += `
                <div class="blog-card">

                    <div class="blog-image">
                        <img src="${p.image || 'https://source.unsplash.com/400x250/?blog'}">
                    </div>

                    <div class="blog-content">

                        <span class="category">${p.category || "General"}</span>

                        <h3 contenteditable="true" id="title${i}">${p.title}</h3>

                        <p contenteditable="true" id="content${i}">
                            ${p.content}
                        </p>

                        <!-- CHANGE CATEGORY -->
                        <input type="text" id="category${i}" value="${p.category || ''}">

                        <!-- CHANGE IMAGE -->
                        <input type="file" onchange="updateImage(event, ${i})">

                        <div class="button-row">
                            <button onclick="updatePost(${i})">Save</button>
                            <button onclick="deletePost(${i})">Delete</button>
                        </div>

                    </div>

                </div>`;
            }

        });
    }

    // ================= VIEW =================
    if (type === "view") {

        let div = document.getElementById("viewPosts");
        if (!div) return;

        div.innerHTML = "";

        posts.forEach((p, i) => {

            let date = new Date();
            let day = date.getDate();
            let month = date.toLocaleString('default', { month: 'short' });

            div.innerHTML += `
            <div class="blog-card">

                <div class="blog-image">
                    <span class="date">${day}<br>${month}</span>
                    <img src="${p.image || 'https://source.unsplash.com/400x250/?blog'}">
                </div>

                <div class="blog-content">

                    <span class="category">${p.category || "General"}</span>

                    <h3>${p.title}</h3>

                    <small>By ${p.user}</small>

                    <p>${p.content.substring(0,120)}...</p>

                    <a href="#" onclick="readMore(${i}, this)">Continue Reading</a>

                    <div class="button-row">
                        ❤️ ${p.likes || 0}
                        <button onclick="likePost(${i})">Like</button>
                        <button onclick="commentPost(${i})">Comment</button>
                    </div>

                </div>

            </div>`;
        });
    }
}

function updatePost(i) {

    let posts = JSON.parse(localStorage.getItem("posts")) || [];

    // 🔹 Get updated values
    let newTitle = document.getElementById("title" + i).innerText;
    let newContent = document.getElementById("content" + i).innerText;
    let newCategory = document.getElementById("category" + i).value;

    // 🔹 Debug (optional)
    console.log("New Category:", newCategory);

    // 🔹 Update
    posts[i].title = newTitle;
    posts[i].content = newContent;
    posts[i].category = newCategory;   // 🔥 MUST BE PRESENT

    // 🔹 Save
    localStorage.setItem("posts", JSON.stringify(posts));

    alert("Updated Successfully ✅");

    // 🔹 Reload edit section
    showSection("edit");
}

function updateImage(event, i) {
    let file = event.target.files[0];
    let reader = new FileReader();

    reader.onload = function () {
        let posts = JSON.parse(localStorage.getItem("posts"));
        posts[i].image = reader.result;

        localStorage.setItem("posts", JSON.stringify(posts));

        loadPosts("edit");
    };

    if (file) {
        reader.readAsDataURL(file);
    }
}

// ================= EDIT =================
function editPost(i) {

    // 🔹 Step 1: Get latest posts from storage
    let posts = JSON.parse(localStorage.getItem("posts")) || [];

    // 🔹 Step 2: Take input from user
    let newTitle = prompt("Edit Title", posts[i].title);
    let newContent = prompt("Edit Content", posts[i].content);

    // 🔹 Step 3: Validation
    if (!newTitle || !newContent) {
        alert("Edit cancelled");
        return;
    }

    // 🔹 Step 4: Update data
    posts[i].title = newTitle;
    posts[i].content = newContent;

    // 🔹 Step 5: Save updated data
    localStorage.setItem("posts", JSON.stringify(posts));

    // 🔹 Step 6: Success message
    alert("Updated Successfully ✅");

    // 🔹 Step 7: Reload edit section (VERY IMPORTANT)
    showSection("edit");
}

function readMore(i, btn) {
    let posts = JSON.parse(localStorage.getItem("posts"));

    let contentPara = btn.previousElementSibling;

    // Toggle expand/collapse
    if (btn.innerText === "Continue Reading") {
        contentPara.innerText = posts[i].content;
        btn.innerText = "Show Less";
    } else {
        contentPara.innerText = posts[i].content.substring(0, 120) + "...";
        btn.innerText = "Continue Reading";
    }
}

// ================= DELETE =================
function deletePost(i) {
    let posts = JSON.parse(localStorage.getItem("posts"));

    posts.splice(i, 1);

    localStorage.setItem("posts", JSON.stringify(posts));

    loadPosts("edit");
}

// ================= LIKE =================
function likePost(i) {
    let posts = JSON.parse(localStorage.getItem("posts"));

    posts[i].likes++;

    localStorage.setItem("posts", JSON.stringify(posts));

    loadPosts("view");
}

// ================= COMMENT =================
function commentPost(i) {
    let posts = JSON.parse(localStorage.getItem("posts"));

    let c = prompt("Enter comment");

    if (!c) return;

    posts[i].comments.push(c);

    localStorage.setItem("posts", JSON.stringify(posts));

    loadPosts("view");
}

// ================= CATEGORY FILTER =================
function filterCategory(cat) {

    let posts = JSON.parse(localStorage.getItem("posts")) || [];

    // 🔥 FIRST switch section
    showSection("view");

    let div = document.getElementById("viewPosts");
    div.innerHTML = "";

    let found = false;

    posts.forEach((p, i) => {

        if ((p.category || "").trim().toLowerCase() === cat.trim().toLowerCase()) {

            found = true;

            let date = new Date();
            let day = date.getDate();
            let month = date.toLocaleString('default', { month: 'short' });

            div.innerHTML += `
            <div class="blog-card">

                <div class="blog-image">
                    <span class="date">${day}<br>${month}</span>
                    <img src="${p.image || 'https://source.unsplash.com/400x250/?blog'}">
                </div>

                <div class="blog-content">

                    <span class="category">${p.category}</span>

                    <h3>${p.title}</h3>

                    <small>By ${p.user}</small>

                    <p>${p.content.substring(0,120)}...</p>

                    <div class="button-row">
                        ❤️ ${p.likes || 0}
                        <button onclick="likePost(${i})">Like</button>
                        <button onclick="commentPost(${i})">Comment</button>
                    </div>

                </div>

            </div>`;
        }

    });

    if (!found) {
        div.innerHTML = `<h3 style="text-align:center;">No blogs found for "${cat}" 😔</h3>`;
    }
}
// ================= NAVIGATION =================
function showSection(sec) {

    ["home","create","edit","view"].forEach(s => {
        let el = document.getElementById(s);
        if (el) {
            el.style.display = "none";
            el.classList.remove("active");
        }
    });

    let active = document.getElementById(sec);

    if (active) {
        active.style.display = "block";
        active.classList.add("active"); // 🔥 IMPORTANT
    }

    if (sec === "edit") loadPosts("edit");
    if (sec === "view") loadPosts("view");
}

// ================= PROFILE =================
function toggleProfile() {
    let box = document.getElementById("profileBox");
    box.style.display = box.style.display === "block" ? "none" : "block";
}

// ================= IMAGE =================
function uploadImage(event) {
    let reader = new FileReader();

    reader.onload = function () {
        document.getElementById("profilePic").src = reader.result;
        localStorage.setItem("profilePic", reader.result);
    };

    reader.readAsDataURL(event.target.files[0]);
}

// ================= INIT =================
window.onload = function () {

    document.getElementById("home").style.display = "block";

    let user = localStorage.getItem("loggedInUser");
    let email = localStorage.getItem("loggedInEmail");

    document.getElementById("navUser").innerText = user || "User";
    document.getElementById("username").innerText = user || "User";
    document.getElementById("useremail").innerText = email || "Not set";

    let posts = JSON.parse(localStorage.getItem("posts")) || [];
    let userPosts = posts.filter(p => p.user === user).length;

    document.getElementById("userPosts").innerText = "Your Posts: " + userPosts;

    let img = localStorage.getItem("profilePic");
    if (img) document.getElementById("profilePic").src = img;
};