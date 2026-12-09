const $ = (id) => document.getElementById(id);
const loginScreen = $("loginScreen"), welcomeScreen = $("welcomeScreen"), appScreen = $("appScreen");
let signedInUser = "", values = [45,12,78,23,9,56,34], steps = [], stepIndex = 0, timer = null, currentAlgorithm = "bubble";
let comparisons = 0, moves = 0;
const descriptions = {
 bubble:["Bubble Sort","Compare adjacent elements and swap them if they are in the wrong order.","Repeatedly moves larger values toward the end by comparing neighboring items.","O(n²)"],
 selection:["Selection Sort","Find the smallest value in the unsorted section and place it next.","Selects the minimum remaining value and puts it in its final position.","O(n²)"],
 insertion:["Insertion Sort","Take each value and insert it into the correct position in the sorted section.","Builds a sorted portion one item at a time by shifting larger values.","O(n²)"],
 quick:["Quick Sort","Choose a pivot and partition values around it.","Divides the list into smaller partitions around a pivot, then sorts each partition.","Average O(n log n)"],
 counting:["Counting Sort","Count how many times each non-negative integer appears.","Counts occurrences and rebuilds the array in numeric order.","O(n + k)"],
 radix:["Radix Sort","Sort non-negative integers one digit position at a time.","Uses stable digit-based passes, starting from the ones place.","O(d × (n + k))"],
 merge:["Merge Sort","Split the list, sort each half, then merge the sorted halves.","Uses divide and conquer: split into halves and merge sorted results.","O(n log n)"],
 linear:["Linear Search","Check each value until the target is found.","Examines items one by one until it finds the target or reaches the end.","O(n)"],
 binary:["Binary Search","Repeatedly halve a sorted list to find the target.","Checks the middle of a sorted list and eliminates half the remaining range each step.","O(log n)"]
};
function showScreen(screen){[loginScreen,welcomeScreen,appScreen].forEach(s=>s.classList.add("hidden"));screen.classList.remove("hidden")}
$("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  signedInUser=$("loginName").value.trim()||"Guest";
  showScreen(welcomeScreen);
});
$("startButton").addEventListener("click",()=>{
  showScreen(appScreen);
  $("signedInAs").textContent=`Signed in: ${signedInUser}`;
  renderBars();
});
$("signOutButton").addEventListener("click",()=>{stopPlayback();$("loginPassword").value="";$("loginName").value="";showScreen(loginScreen)});
function parseInput(){const parsed=$("numberInput").value.split(/[,\s]+/).filter(Boolean).map(Number);if(!parsed.length||parsed.some(n=>!Number.isFinite(n)||!Number.isInteger(n))){$("message").textContent="Please enter whole numbers separated by commas.";return false}if(parsed.length>30){$("message").textContent="Please use 30 numbers or fewer for a clear visualization.";return false}values=parsed;return true}
function renderBars(highlight=[],sorted=[]){const max=Math.max(1,...values.map(Math.abs));$("bars").innerHTML="";values.forEach((v,i)=>{const bar=document.createElement("div");bar.className="bar"+(highlight.includes(i)?" compare":"")+(sorted.includes(i)?" sorted":"");bar.style.height=`${Math.max(5,Math.abs(v)/max*215)}px`;const label=document.createElement("span");label.textContent=v;bar.appendChild(label);$("bars").appendChild(bar)})}
function snapshot(arr,highlight=[],sorted=[],message="",cmp=0,mv=0){steps.push({arr:[...arr],highlight:[...highlight],sorted:[...sorted],message,cmp,mv})}
function generateSteps(){
 steps=[];comparisons=0;moves=0;let a=[...values];const n=a.length;snapshot(a,[],[],"Ready.");
 const done=()=>snapshot(a,[],Array.from({length:n},(_,i)=>i),"Algorithm complete.",comparisons,moves);
 const cmp=(i,j,msg)=>{comparisons++;snapshot(a,[i,j],[],msg,comparisons,moves)};
 const swap=(i,j,msg)=>{[a[i],a[j]]=[a[j],a[i]];moves++;snapshot(a,[i,j],[],msg,comparisons,moves)};
 if(currentAlgorithm==="binary"||currentAlgorithm==="linear"){
   const target=Number(prompt("Enter the number to search for:"));if(!Number.isFinite(target)){snapshot(a,[],[],"Search cancelled.");return}
   if(currentAlgorithm==="binary"){a.sort((x,y)=>x-y);snapshot(a,[],[],"Binary Search uses a sorted copy of the numbers.");let l=0,r=n-1,found=-1;while(l<=r){let m=Math.floor((l+r)/2);cmp(m,m,`Checking middle value ${a[m]}.`);if(a[m]===target){found=m;snapshot(a,[m],[m],`Found ${target} at position ${m+1}.`,comparisons,moves);break}if(a[m]<target)l=m+1;else r=m-1}if(found<0)snapshot(a,[],[] ,`${target} was not found.`,comparisons,moves)}
   else{let found=-1;for(let i=0;i<n;i++){cmp(i,i,`Checking ${a[i]}.`);if(a[i]===target){found=i;snapshot(a,[i],[i],`Found ${target} at position ${i+1}.`,comparisons,moves);break}}if(found<0)snapshot(a,[],[],`${target} was not found.`,comparisons,moves)}
   return;
 }
 if(["counting","radix"].includes(currentAlgorithm)&&a.some(v=>v<0)){snapshot(a,[],[],"Counting Sort and Radix Sort in this demo require non-negative integers.");return}
 if(currentAlgorithm==="bubble"){for(let i=0;i<n;i++)for(let j=0;j<n-i-1;j++){cmp(j,j+1,`Compare ${a[j]} and ${a[j+1]}.`);if(a[j]>a[j+1])swap(j,j+1,`Swap ${a[j]} and ${a[j+1]}.`)}}
 if(currentAlgorithm==="selection"){for(let i=0;i<n;i++){let min=i;for(let j=i+1;j<n;j++){cmp(min,j,`Compare current minimum ${a[min]} with ${a[j]}.`);if(a[j]<a[min])min=j}if(min!==i)swap(i,min,`Place ${a[i]} in its selected position.`)}}
 if(currentAlgorithm==="insertion"){for(let i=1;i<n;i++){let key=a[i],j=i-1;while(j>=0){cmp(j,i,`Compare ${a[j]} with key ${key}.`);if(a[j]>key){a[j+1]=a[j];moves++;snapshot(a,[j,j+1],[],`Shift ${a[j]} one position right.`,comparisons,moves);j--}else break}a[j+1]=key;moves++;snapshot(a,[j+1],[],`Insert ${key} at position ${j+2}.`,comparisons,moves)}}
 if(currentAlgorithm==="quick"){function qsort(lo,hi){if(lo>=hi)return;let pivot=a[hi],i=lo;for(let j=lo;j<hi;j++){cmp(j,hi,`Compare ${a[j]} with pivot ${pivot}.`);if(a[j]<pivot){if(i!==j)swap(i,j,"Move value below pivot to the left.");i++}}swap(i,hi,`Place pivot ${pivot} in its final position.`);qsort(lo,i-1);qsort(i+1,hi)}qsort(0,n-1)}
 if(currentAlgorithm==="merge"){function mergeSort(lo,hi){if(hi-lo<1)return;let mid=Math.floor((lo+hi)/2);mergeSort(lo,mid);mergeSort(mid+1,hi);let left=a.slice(lo,mid+1),right=a.slice(mid+1,hi+1),i=0,j=0,k=lo;while(i<left.length&&j<right.length){comparisons++;if(left[i]<=right[j])a[k]=left[i++];else a[k]=right[j++];moves++;snapshot(a,[k],[],`Merge values into position ${k+1}.`,comparisons,moves);k++}while(i<left.length){a[k]=left[i++];moves++;snapshot(a,[k],[],`Copy remaining value to position ${k+1}.`,comparisons,moves);k++}while(j<right.length){a[k]=right[j++];moves++;snapshot(a,[k],[],`Copy remaining value to position ${k+1}.`,comparisons,moves);k++}}mergeSort(0,n-1)}
 if(currentAlgorithm==="counting"){let max=Math.max(...a),count=Array(max+1).fill(0);a.forEach(v=>count[v]++);let k=0;for(let v=0;v<count.length;v++)while(count[v]-- >0){a[k]=v;moves++;snapshot(a,[k],[],`Write ${v} into the array.`,comparisons,moves);k++}}
 if(currentAlgorithm==="radix"){let max=Math.max(...a);for(let exp=1;Math.floor(max/exp)>0;exp*=10){let out=Array(n),count=Array(10).fill(0);for(let v of a)count[Math.floor(v/exp)%10]++;for(let i=1;i<10;i++)count[i]+=count[i-1];for(let i=n-1;i>=0;i--){let d=Math.floor(a[i]/exp)%10;out[--count[d]]=a[i]}a=out;moves+=n;snapshot(a,[],[],`Completed digit pass for place value ${exp}.`,comparisons,moves)}}
 done();
}
function showStep(){if(stepIndex>=steps.length){stopPlayback();return}const s=steps[stepIndex];values=s.arr;$("numberInput").value=values.join(", ");renderBars(s.highlight,s.sorted);$("message").textContent=s.message;$("comparisons").textContent=s.cmp;$("swaps").textContent=s.mv;$("stepCount").textContent=stepIndex+1;stepIndex++}
function stopPlayback(){if(timer){clearInterval(timer);timer=null}}
function play(){if(!steps.length||stepIndex>=steps.length){if(!parseInput())return;generateSteps();stepIndex=0;$("comparisons").textContent="0";$("swaps").textContent="0";$("stepCount").textContent="0"}if(timer)return;const delay=1100-Number($("speedInput").value)*95;timer=setInterval(()=>{if(stepIndex>=steps.length){stopPlayback();return}showStep()},Math.max(150,delay));}
$("playButton").addEventListener("click",play);$("pauseButton").addEventListener("click",stopPlayback);
$("stepButton").addEventListener("click",()=>{stopPlayback();if(!steps.length||stepIndex>=steps.length){if(!parseInput())return;generateSteps();stepIndex=0}showStep()});
$("resetButton").addEventListener("click",()=>{stopPlayback();steps=[];stepIndex=0;comparisons=0;moves=0;parseInput();renderBars();$("message").textContent="Reset complete. Press Start or Step.";["comparisons","swaps","stepCount"].forEach(id=>$(id).textContent="0")});
$("applyButton").addEventListener("click",()=>{stopPlayback();if(parseInput()){steps=[];stepIndex=0;renderBars();$("message").textContent="Numbers updated."}});
$("randomButton").addEventListener("click",()=>{stopPlayback();values=Array.from({length:7},()=>Math.floor(Math.random()*90)+5);$("numberInput").value=values.join(", ");steps=[];stepIndex=0;renderBars();$("message").textContent="Random numbers generated."});
function selectAlgorithm(key){stopPlayback();currentAlgorithm=key;const d=descriptions[key];$("algorithmTitle").textContent=d[0];$("algorithmDescription").textContent=d[1];$("infoText").textContent=d[2];$("timeComplexity").textContent=d[3];document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.algorithm===key));steps=[];stepIndex=0;renderBars();$("message").textContent=`${d[0]} selected. Press Start to begin.`;["comparisons","swaps","stepCount"].forEach(id=>$(id).textContent="0")}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>selectAlgorithm(b.dataset.algorithm)));
$("ownerImage").addEventListener("change",e=>{const file=e.target.files[0];if(file){const reader=new FileReader();reader.onload=ev=>$("ownerPreview").src=ev.target.result;reader.readAsDataURL(file)}});
renderBars();
