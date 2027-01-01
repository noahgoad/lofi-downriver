// Ask only on New game. Closing the dialog never archives a save.
globalThis.riverProfile = function(start, cancel) {
 if(document.getElementById('riverProfile')) return
 const dialog=document.createElement('dialog')
 dialog.id='riverProfile'
 dialog.className='bb-glass'
 dialog.setAttribute('aria-labelledby','profileTitle')
 dialog.innerHTML=`<form>
  <label id="profileTitle" for="profileName">Profile name</label>
  <input id="profileName" placeholder="Enter your name" autocomplete="off" spellcheck="false" aria-describedby="profileHint" autofocus>
  <div id="profileHint" role="status">1–16 characters</div>
  <footer><button class="bb-btn" type="button">Back</button>
  <button type="submit" class="bb-btn bb-btn-lantern">Start game</button></footer>
 </form>`
 const input=dialog.querySelector('input'),hint=dialog.querySelector('#profileHint')
 const message=t=>{hint.textContent=t;input.setAttribute('aria-invalid',String(!!t));if(!t)hint.textContent='1–16 characters'}
 function close(){dialog.close();dialog.remove()}
 function back(){close();cancel()}
 dialog.oncancel=e=>{e.preventDefault();back()}
 dialog.querySelector('button').onclick=back
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onkeyup=e=>e.stopPropagation()
 input.oninput=()=>message('')
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.normalize('NFC').trim().replace(/\s+/gu,' ')
  const error=!name?'Enter a name.':name.length>16?'Use up to 16 characters.':
   !/^[\p{L}\p{N} '-]+$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)?"Use letters, numbers, spaces, ' or -.":''
  if(error){message(error);input.focus();return}
  close();start(name)
 }
 document.body.append(dialog)
 dialog.showModal()
 input.focus()
}
