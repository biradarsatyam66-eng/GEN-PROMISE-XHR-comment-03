const cl = console.log;

const commentform = document.getElementById('commentform');
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');
const postIdControl = document.getElementById('postId');
const addBtn = document.getElementById('addBtn');
const updBtn = document.getElementById('updBtn');
const commentContainer = document.getElementById('commentContainer');
const spinner = document.getElementById('spinner');


let commentArr = [];

const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const COMMENT_URL = `${BASE_URL}/comments.json`


function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function makeapiCall(method,api_uri,body=null){
    spinner.classList.remove('d-none')

    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()

        xhr.open(method,api_uri)

        xhr.send(body?JSON.stringify(body):null)

        xhr.onload = function(){
            if(xhr.status>=200 && xhr.status<=299){
                let res = JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            reject(xhr)
        }
    })
};


function createcomments(arr){
    let result =''
    arr.forEach(c => {
        result+=`
        <div class="col-md-3 mb-3" id='${c.id}'>
					<div class="card h-100">
						<div class="card-header">
							<h3>${c.name}</h3>
						</div>

						<div class="card-body">
							<p>${c.body}</p>

                                <hr>

							<h6 class='bg-warning p-2'>${c.email}</h6>
						</div>

						<div class="card-footer  d-flex justify-content-between">
                            <button onclick='OnEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                            <button onclick='OnDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                        </div>
					</div>
		</div>
        `
    });
    commentContainer.innerHTML = result
}


function fetchcomment(){
    makeapiCall('GET',COMMENT_URL,null)
    .then(res=>{
        for (const key in res) {
            res[key].id = key
            commentArr.unshift(res[key])
        }
        createcomments(commentArr)
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>
        spinner.classList.add('d-none')
    )
}
fetchcomment();


function onsubmitComent(eve){
    eve.preventDefault();

    let new_obj = {
        name: nameControl.value,
        body: bodyControl.value,
        email: emailControl.value,
        postId: postIdControl.value
    }
    
    makeapiCall('POST',COMMENT_URL,new_obj)
    .then(res=>{
        new_obj.id = res.name
        singlecomentCreate(new_obj)
        commentform.reset()
        snackbar(`Comment with ID ${new_obj.id} is creaded successfully!!!`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function singlecomentCreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-3 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
						<div class="card-header">
							<h3>${obj.name}</h3>
						</div>

						<div class="card-body">
							<p>${obj.body}</p>

                                <hr>

							<h6 class='bg-warning p-2'>${obj.email}</h6>
						</div>

						<div class="card-footer  d-flex justify-content-between">
                            <button onclick='OnEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                            <button onclick='OnDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                        </div>
	</div>
    `
    commentContainer.prepend(col);
}

function OnEdit(eve){
    let EDIT_ID = eve.closest('.col-md-3').id
    localStorage.setItem('EDIT_ID',EDIT_ID)

    let EDIT_URL = `${BASE_URL}/comments/${EDIT_ID}.json`

    makeapiCall('GET',EDIT_URL,null)
    .then(res=>{
        nameControl.value = res.name;
        bodyControl.value = res.body;
        emailControl.value = res.email;
        postIdControl.value = res.postId

        commentform.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        addBtn.classList.add('d-none');
        updBtn.classList.remove('d-none');
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function oncomentupd(){
    let update_id = localStorage.getItem('EDIT_ID')

    let update_url = `${BASE_URL}/comments/${update_id}.json`

    let Update_obj ={
         name: nameControl.value,
        body: bodyControl.value,
        email: emailControl.value,
        postId: postIdControl.value,
        id : update_id
    }

    makeapiCall("PATCH",update_url,Update_obj)
    .then(res=>{
        let col = document.getElementById(update_id)
        col.querySelector('.card-header h3').innerText = Update_obj.name;
        col.querySelector('.card-body p').innerText = Update_obj.body;
        col.querySelector('.card-body h6').innerText = Update_obj.email;

        col.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        addBtn.classList.remove('d-none');
        updBtn.classList.add('d-none');
        commentform.reset()
        snackbar(`Comment with id${update_id} is updated successfully!!`,'success');
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}

function OnDelete(eve){
    Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
    if (result.isConfirmed){
        let delete_id = eve.closest('.col-md-3').id

        let delete_url = `${BASE_URL}/comments/${delete_id}.json`

        makeapiCall('DELETE',delete_url,null)
        .then(res=>{
            eve.closest('.col-md-3').remove()
            snackbar(`Comment with id${delete_id} is deleted successfully!!`,'success')
        })
        .catch(err=>{
            snackbar(err,'error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')
        })
    }
});
}






commentform.addEventListener('submit', onsubmitComent);
updBtn.addEventListener('click',oncomentupd);