var m2=globalThis,c2=m2.ShadowRoot&&(m2.ShadyCSS===void 0||m2.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,u5=Symbol(),G3=new WeakMap,y1=class{constructor(e,C,H){if(this._$cssResult$=!0,H!==u5)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=C}get styleSheet(){let e=this.o,C=this.t;if(c2&&e===void 0){let H=C!==void 0&&C.length===1;H&&(e=G3.get(C)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),H&&G3.set(C,e))}return e}toString(){return this.cssText}},m=t=>new y1(typeof t=="string"?t:t+"",void 0,u5),p=(t,...e)=>{let C=t.length===1?t[0]:e.reduce((H,V,r)=>H+(L=>{if(L._$cssResult$===!0)return L.cssText;if(typeof L=="number")return L;throw Error("Value passed to 'css' function must be a 'css' function result: "+L+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(V)+t[r+1],t[0]);return new y1(C,t,u5)},u2=(t,e)=>{if(c2)t.adoptedStyleSheets=e.map(C=>C instanceof CSSStyleSheet?C:C.styleSheet);else for(let C of e){let H=document.createElement("style"),V=m2.litNonce;V!==void 0&&H.setAttribute("nonce",V),H.textContent=C.cssText,t.appendChild(H)}},v5=c2?t=>t:t=>t instanceof CSSStyleSheet?(e=>{let C="";for(let H of e.cssRules)C+=H.cssText;return m(C)})(t):t;var{is:f4,defineProperty:Z4,getOwnPropertyDescriptor:S4,getOwnPropertyNames:g4,getOwnPropertySymbols:_4,getPrototypeOf:b4}=Object,v2=globalThis,j3=v2.trustedTypes,y4=j3?j3.emptyScript:"",O4=v2.reactiveElementPolyfillSupport,Q1=(t,e)=>t,h5={toAttribute(t,e){switch(e){case Boolean:t=t?y4:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let C=t;switch(e){case Boolean:C=t!==null;break;case Number:C=t===null?null:Number(t);break;case Object:case Array:try{C=JSON.parse(t)}catch{C=null}}return C}},h2=(t,e)=>!f4(t,e),q3={attribute:!0,type:String,converter:h5,reflect:!1,useDefault:!1,hasChanged:h2};Symbol.metadata??=Symbol("metadata"),v2.litPropertyMetadata??=new WeakMap;var J=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,C=q3){if(C.state&&(C.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((C=Object.create(C)).wrapped=!0),this.elementProperties.set(e,C),!C.noAccessor){let H=Symbol(),V=this.getPropertyDescriptor(e,H,C);V!==void 0&&Z4(this.prototype,e,V)}}static getPropertyDescriptor(e,C,H){let{get:V,set:r}=S4(this.prototype,e)??{get(){return this[C]},set(L){this[C]=L}};return{get:V,set(L){let i=V?.call(this);r?.call(this,L),this.requestUpdate(e,i,H)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??q3}static _$Ei(){if(this.hasOwnProperty(Q1("elementProperties")))return;let e=b4(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(Q1("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Q1("properties"))){let C=this.properties,H=[...g4(C),..._4(C)];for(let V of H)this.createProperty(V,C[V])}let e=this[Symbol.metadata];if(e!==null){let C=litPropertyMetadata.get(e);if(C!==void 0)for(let[H,V]of C)this.elementProperties.set(H,V)}this._$Eh=new Map;for(let[C,H]of this.elementProperties){let V=this._$Eu(C,H);V!==void 0&&this._$Eh.set(V,C)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let C=[];if(Array.isArray(e)){let H=new Set(e.flat(1/0).reverse());for(let V of H)C.unshift(v5(V))}else e!==void 0&&C.push(v5(e));return C}static _$Eu(e,C){let H=C.attribute;return H===!1?void 0:typeof H=="string"?H:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,C=this.constructor.elementProperties;for(let H of C.keys())this.hasOwnProperty(H)&&(e.set(H,this[H]),delete this[H]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return u2(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,C,H){this._$AK(e,H)}_$ET(e,C){let H=this.constructor.elementProperties.get(e),V=this.constructor._$Eu(e,H);if(V!==void 0&&H.reflect===!0){let r=(H.converter?.toAttribute!==void 0?H.converter:h5).toAttribute(C,H.type);this._$Em=e,r==null?this.removeAttribute(V):this.setAttribute(V,r),this._$Em=null}}_$AK(e,C){let H=this.constructor,V=H._$Eh.get(e);if(V!==void 0&&this._$Em!==V){let r=H.getPropertyOptions(V),L=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:h5;this._$Em=V;let i=L.fromAttribute(C,r.type);this[V]=i??this._$Ej?.get(V)??i,this._$Em=null}}requestUpdate(e,C,H,V=!1,r){if(e!==void 0){let L=this.constructor;if(V===!1&&(r=this[e]),H??=L.getPropertyOptions(e),!((H.hasChanged??h2)(r,C)||H.useDefault&&H.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(L._$Eu(e,H))))return;this.C(e,C,H)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,C,{useDefault:H,reflect:V,wrapped:r},L){H&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,L??C??this[e]),r!==!0||L!==void 0)||(this._$AL.has(e)||(this.hasUpdated||H||(C=void 0),this._$AL.set(e,C)),V===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(C){Promise.reject(C)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[V,r]of this._$Ep)this[V]=r;this._$Ep=void 0}let H=this.constructor.elementProperties;if(H.size>0)for(let[V,r]of H){let{wrapped:L}=r,i=this[V];L!==!0||this._$AL.has(V)||i===void 0||this.C(V,void 0,r,i)}}let e=!1,C=this._$AL;try{e=this.shouldUpdate(C),e?(this.willUpdate(C),this._$EO?.forEach(H=>H.hostUpdate?.()),this.update(C)):this._$EM()}catch(H){throw e=!1,this._$EM(),H}e&&this._$AE(C)}willUpdate(e){}_$AE(e){this._$EO?.forEach(C=>C.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(C=>this._$ET(C,this[C])),this._$EM()}updated(e){}firstUpdated(e){}};J.elementStyles=[],J.shadowRootOptions={mode:"open"},J[Q1("elementProperties")]=new Map,J[Q1("finalized")]=new Map,O4?.({ReactiveElement:J}),(v2.reactiveElementVersions??=[]).push("2.1.2");var f5=globalThis,Q3=t=>t,x2=f5.trustedTypes,K3=x2?x2.createPolicy("lit-html",{createHTML:t=>t}):void 0,Z5="$lit$",C1=`lit$${Math.random().toFixed(9).slice(2)}$`,S5="?"+C1,w4=`<${S5}>`,c1=document,X1=()=>c1.createComment(""),Y1=t=>t===null||typeof t!="object"&&typeof t!="function",g5=Array.isArray,H0=t=>g5(t)||typeof t?.[Symbol.iterator]=="function",x5=`[ 	
\f\r]`,K1=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,X3=/-->/g,Y3=/>/g,p1=RegExp(`>|${x5}(?:([^\\s"'>=/]+)(${x5}*=${x5}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),J3=/'/g,C0=/"/g,V0=/^(?:script|style|textarea|title)$/i,_5=t=>(e,...C)=>({_$litType$:t,strings:e,values:C}),n=_5(1),m6=_5(2),c6=_5(3),F=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),e0=new WeakMap,m1=c1.createTreeWalker(c1,129);function t0(t,e){if(!g5(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return K3!==void 0?K3.createHTML(e):e}var r0=(t,e)=>{let C=t.length-1,H=[],V,r=e===2?"<svg>":e===3?"<math>":"",L=K1;for(let i=0;i<C;i++){let o=t[i],a,M,s=-1,d=0;for(;d<o.length&&(L.lastIndex=d,M=L.exec(o),M!==null);)d=L.lastIndex,L===K1?M[1]==="!--"?L=X3:M[1]!==void 0?L=Y3:M[2]!==void 0?(V0.test(M[2])&&(V=RegExp("</"+M[2],"g")),L=p1):M[3]!==void 0&&(L=p1):L===p1?M[0]===">"?(L=V??K1,s=-1):M[1]===void 0?s=-2:(s=L.lastIndex-M[2].length,a=M[1],L=M[3]===void 0?p1:M[3]==='"'?C0:J3):L===C0||L===J3?L=p1:L===X3||L===Y3?L=K1:(L=p1,V=void 0);let u=L===p1&&t[i+1].startsWith("/>")?" ":"";r+=L===K1?o+w4:s>=0?(H.push(a),o.slice(0,s)+Z5+o.slice(s)+C1+u):o+C1+(s===-2?i:u)}return[t0(t,r+(t[C]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),H]},J1=class t{constructor({strings:e,_$litType$:C},H){let V;this.parts=[];let r=0,L=0,i=e.length-1,o=this.parts,[a,M]=r0(e,C);if(this.el=t.createElement(a,H),m1.currentNode=this.el.content,C===2||C===3){let s=this.el.content.firstChild;s.replaceWith(...s.childNodes)}for(;(V=m1.nextNode())!==null&&o.length<i;){if(V.nodeType===1){if(V.hasAttributes())for(let s of V.getAttributeNames())if(s.endsWith(Z5)){let d=M[L++],u=V.getAttribute(s).split(C1),b=/([.?@])?(.*)/.exec(d);o.push({type:1,index:r,name:b[2],strings:u,ctor:b[1]==="."?Z2:b[1]==="?"?S2:b[1]==="@"?g2:v1}),V.removeAttribute(s)}else s.startsWith(C1)&&(o.push({type:6,index:r}),V.removeAttribute(s));if(V0.test(V.tagName)){let s=V.textContent.split(C1),d=s.length-1;if(d>0){V.textContent=x2?x2.emptyScript:"";for(let u=0;u<d;u++)V.append(s[u],X1()),m1.nextNode(),o.push({type:2,index:++r});V.append(s[d],X1())}}}else if(V.nodeType===8)if(V.data===S5)o.push({type:2,index:r});else{let s=-1;for(;(s=V.data.indexOf(C1,s+1))!==-1;)o.push({type:7,index:r}),s+=C1.length-1}r++}}static createElement(e,C){let H=c1.createElement("template");return H.innerHTML=e,H}};function u1(t,e,C=t,H){if(e===F)return e;let V=H!==void 0?C._$Co?.[H]:C._$Cl,r=Y1(e)?void 0:e._$litDirective$;return V?.constructor!==r&&(V?._$AO?.(!1),r===void 0?V=void 0:(V=new r(t),V._$AT(t,C,H)),H!==void 0?(C._$Co??=[])[H]=V:C._$Cl=V),V!==void 0&&(e=u1(t,V._$AS(t,e.values),V,H)),e}var f2=class{constructor(e,C){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=C}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:C},parts:H}=this._$AD,V=(e?.creationScope??c1).importNode(C,!0);m1.currentNode=V;let r=m1.nextNode(),L=0,i=0,o=H[0];for(;o!==void 0;){if(L===o.index){let a;o.type===2?a=new O1(r,r.nextSibling,this,e):o.type===1?a=new o.ctor(r,o.name,o.strings,this,e):o.type===6&&(a=new _2(r,this,e)),this._$AV.push(a),o=H[++i]}L!==o?.index&&(r=m1.nextNode(),L++)}return m1.currentNode=c1,V}p(e){let C=0;for(let H of this._$AV)H!==void 0&&(H.strings!==void 0?(H._$AI(e,H,C),C+=H.strings.length-2):H._$AI(e[C])),C++}},O1=class t{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,C,H,V){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=e,this._$AB=C,this._$AM=H,this.options=V,this._$Cv=V?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,C=this._$AM;return C!==void 0&&e?.nodeType===11&&(e=C.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,C=this){e=u1(this,e,C),Y1(e)?e===l||e==null||e===""?(this._$AH!==l&&this._$AR(),this._$AH=l):e!==this._$AH&&e!==F&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):H0(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==l&&Y1(this._$AH)?this._$AA.nextSibling.data=e:this.T(c1.createTextNode(e)),this._$AH=e}$(e){let{values:C,_$litType$:H}=e,V=typeof H=="number"?this._$AC(e):(H.el===void 0&&(H.el=J1.createElement(t0(H.h,H.h[0]),this.options)),H);if(this._$AH?._$AD===V)this._$AH.p(C);else{let r=new f2(V,this),L=r.u(this.options);r.p(C),this.T(L),this._$AH=r}}_$AC(e){let C=e0.get(e.strings);return C===void 0&&e0.set(e.strings,C=new J1(e)),C}k(e){g5(this._$AH)||(this._$AH=[],this._$AR());let C=this._$AH,H,V=0;for(let r of e)V===C.length?C.push(H=new t(this.O(X1()),this.O(X1()),this,this.options)):H=C[V],H._$AI(r),V++;V<C.length&&(this._$AR(H&&H._$AB.nextSibling,V),C.length=V)}_$AR(e=this._$AA.nextSibling,C){for(this._$AP?.(!1,!0,C);e!==this._$AB;){let H=Q3(e).nextSibling;Q3(e).remove(),e=H}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},v1=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,C,H,V,r){this.type=1,this._$AH=l,this._$AN=void 0,this.element=e,this.name=C,this._$AM=V,this.options=r,H.length>2||H[0]!==""||H[1]!==""?(this._$AH=Array(H.length-1).fill(new String),this.strings=H):this._$AH=l}_$AI(e,C=this,H,V){let r=this.strings,L=!1;if(r===void 0)e=u1(this,e,C,0),L=!Y1(e)||e!==this._$AH&&e!==F,L&&(this._$AH=e);else{let i=e,o,a;for(e=r[0],o=0;o<r.length-1;o++)a=u1(this,i[H+o],C,o),a===F&&(a=this._$AH[o]),L||=!Y1(a)||a!==this._$AH[o],a===l?e=l:e!==l&&(e+=(a??"")+r[o+1]),this._$AH[o]=a}L&&!V&&this.j(e)}j(e){e===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Z2=class extends v1{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===l?void 0:e}},S2=class extends v1{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==l)}},g2=class extends v1{constructor(e,C,H,V,r){super(e,C,H,V,r),this.type=5}_$AI(e,C=this){if((e=u1(this,e,C,0)??l)===F)return;let H=this._$AH,V=e===l&&H!==l||e.capture!==H.capture||e.once!==H.once||e.passive!==H.passive,r=e!==l&&(H===l||V);V&&this.element.removeEventListener(this.name,this,H),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},_2=class{constructor(e,C,H){this.element=e,this.type=6,this._$AN=void 0,this._$AM=C,this.options=H}get _$AU(){return this._$AM._$AU}_$AI(e){u1(this,e)}},L0={M:Z5,P:C1,A:S5,C:1,L:r0,R:f2,D:H0,V:u1,I:O1,H:v1,N:S2,U:g2,B:Z2,F:_2},k4=f5.litHtmlPolyfillSupport;k4?.(J1,O1),(f5.litHtmlVersions??=[]).push("3.3.3");var h1=(t,e,C)=>{let H=C?.renderBefore??e,V=H._$litPart$;if(V===void 0){let r=C?.renderBefore??null;H._$litPart$=V=new O1(e.insertBefore(X1(),r),r,void 0,C??{})}return V._$AI(t),V};var b5=globalThis,c=class extends J{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let C=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=h1(C,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};c._$litElement$=!0,c.finalized=!0,b5.litElementHydrateSupport?.({LitElement:c});var T4=b5.litElementPolyfillSupport;T4?.({LitElement:c});(b5.litElementVersions??=[]).push("4.2.2");var D={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},U=t=>(...e)=>({_$litDirective$:t,values:e}),o1=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,C,H){this._$Ct=e,this._$AM=C,this._$Ci=H}_$AS(e,C){return this.update(e,C)}update(e,C){return this.render(...C)}};var{I:T6}=L0;var b2=t=>t.strings===void 0;var P4={},i0=(t,e=P4)=>t._$AH=e;var C2=U(class extends o1{constructor(t){if(super(t),t.type!==D.PROPERTY&&t.type!==D.ATTRIBUTE&&t.type!==D.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!b2(t))throw Error("`live` bindings can only contain a single expression")}render(t){return t}update(t,[e]){if(e===F||e===l)return e;let C=t.element,H=t.name;if(t.type===D.PROPERTY){if(e===C[H])return F}else if(t.type===D.BOOLEAN_ATTRIBUTE){if(!!e===C.hasAttribute(H))return F}else if(t.type===D.ATTRIBUTE&&C.getAttribute(H)===e+"")return F;return i0(t),e}});var o0="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z";var a0="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z";var M0=0,n0=0,w1=[],y5=!1;function R4(){y5=!1;let t=w1.length;for(let e=0;e<t;e++){let C=w1[e];if(C)try{C()}catch(H){setTimeout(()=>{throw H})}}w1.splice(0,t),n0+=t}var P={after(t){return{run(e){return window.setTimeout(e,t)},cancel(e){window.clearTimeout(e)}}},run(t,e){return window.setTimeout(t,e)},cancel(t){window.clearTimeout(t)}};var G={run(t){return window.requestAnimationFrame(t)},cancel(t){window.cancelAnimationFrame(t)}};var y2={run(t){return window.requestIdleCallback?window.requestIdleCallback(t):window.setTimeout(t,16)},cancel(t){window.cancelIdleCallback?window.cancelIdleCallback(t):window.clearTimeout(t)}};var y={run(t){y5||(y5=!0,queueMicrotask(()=>R4())),w1.push(t);let e=M0;return M0+=1,e},cancel(t){let e=t-n0;if(e>=0){if(!w1[e])throw new Error(`invalid async handle: ${t}`);w1[e]=null}}};var e2=new Set,h=class t{static debounce(e,C,H){return e instanceof t?e._cancelAsync():e=new t,e.setConfig(C,H),e}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(e,C){this._asyncModule=e,this._callback=C,this._timer=this._asyncModule.run(()=>{this._timer=null,e2.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),e2.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function O2(t){e2.add(t)}function E4(){let t=!!e2.size;return e2.forEach(e=>{try{e.flush()}catch(C){setTimeout(()=>{throw C})}}),t}var x1=()=>{let t;do t=E4();while(t)};var H2=(t,e)=>{let C=t._$AN;if(C===void 0)return!1;for(let H of C)H._$AO?.(e,!1),H2(H,e);return!0},w2=t=>{let e,C;do{if((e=t._$AM)===void 0)break;C=e._$AN,C.delete(t),t=e}while(C?.size===0)},s0=t=>{for(let e;e=t._$AM;t=e){let C=e._$AN;if(C===void 0)e._$AN=C=new Set;else if(C.has(t))break;C.add(t),I4(e)}};function B4(t){this._$AN!==void 0?(w2(this),this._$AM=t,s0(this)):this._$AM=t}function F4(t,e=!1,C=0){let H=this._$AH,V=this._$AN;if(V!==void 0&&V.size!==0)if(e)if(Array.isArray(H))for(let r=C;r<H.length;r++)H2(H[r],!1),w2(H[r]);else H!=null&&(H2(H,!1),w2(H));else H2(this,t)}var I4=t=>{t.type==D.CHILD&&(t._$AP??=F4,t._$AQ??=B4)},k2=class extends o1{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,C,H){super._$AT(e,C,H),s0(this),this.isConnected=e._$AU}_$AO(e,C=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),C&&(H2(this,e),w2(this))}setValue(e){if(b2(this._$Ct))this._$Ct._$AI(e,this);else{let C=[...this._$Ct._$AH];C[this._$Ci]=e,this._$Ct._$AI(C,this,0)}}disconnected(){}reconnected(){}};var d0=Symbol("valueNotInitialized"),k1=class extends k2{constructor(e){if(super(e),e.type!==D.ELEMENT)throw new Error(`\`${this.constructor.name}\` must be bound to an element.`);this.previousValue=d0}render(e,C){return l}update(e,[C,H]){return this.hasChanged(H)?(this.host=e.options&&e.options.host,this.element=e.element,this.renderer=C,this.previousValue===d0?this.addRenderer():this.runRenderer(),this.previousValue=Array.isArray(H)?[...H]:H,l):l}reconnected(){this.addRenderer()}disconnected(){this.removeRenderer()}addRenderer(){throw new Error("The `addRenderer` method must be implemented.")}runRenderer(){throw new Error("The `runRenderer` method must be implemented.")}removeRenderer(){throw new Error("The `removeRenderer` method must be implemented.")}renderRenderer(e,...C){let H=this.renderer.call(this.host,...C);h1(H,e,{host:this.host})}hasChanged(e){return Array.isArray(e)?!Array.isArray(this.previousValue)||this.previousValue.length!==e.length?!0:e.some((C,H)=>C!==this.previousValue[H]):this.previousValue!==e}};var V2=Symbol("contentUpdateDebouncer"),O5=class extends k1{addRenderer(){this.element.rowDetailsRenderer=(e,C,H)=>{this.renderRenderer(e,H.item,H,C)}}runRenderer(){this.element[V2]=h.debounce(this.element[V2],y,()=>{this.element.requestContentUpdate()})}removeRenderer(){this.element.rowDetailsRenderer=null}},i8=U(O5);var t2=class extends k1{get rendererProperty(){throw new Error("The `rendererProperty` getter must be implemented.")}addRenderer(){this.element[this.rendererProperty]=(e,C)=>{this.renderRenderer(e,C)}}runRenderer(){let e=this.element._grid;e[V2]=h.debounce(e[V2],y,()=>{e.requestContentUpdate()})}removeRenderer(){this.element[this.rendererProperty]=null}},w5=class extends t2{get rendererProperty(){return"renderer"}addRenderer(){this.element[this.rendererProperty]=(e,C,H)=>{this.renderRenderer(e,H.item,H,C)}}},k5=class extends t2{get rendererProperty(){return"headerRenderer"}},T5=class extends t2{get rendererProperty(){return"footerRenderer"}},P5=U(w5),l8=U(k5),A8=U(T5);var T2=U(class extends o1{constructor(t){if(super(t),t.type!==D.ATTRIBUTE||t.name!=="class"||t.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(t){return" "+Object.keys(t).filter(e=>t[e]).join(" ")+" "}update(t,[e]){if(this.st===void 0){this.st=new Set,t.strings!==void 0&&(this.nt=new Set(t.strings.join(" ").split(/\s/).filter(H=>H!=="")));for(let H in e)e[H]&&!this.nt?.has(H)&&this.st.add(H);return this.render(e)}let C=t.element.classList;for(let H of this.st)H in e||(C.remove(H),this.st.delete(H));for(let H in e){let V=!!e[H];V===this.st.has(H)||this.nt?.has(H)||(V?(C.add(H),this.st.add(H)):(C.remove(H),this.st.delete(H)))}return F}});var P2=p`
  .sr-only {
    border: 0 !important;
    clip: rect(1px, 1px, 1px, 1px) !important;
    clip-path: inset(50%) !important;
    height: 1px !important;
    margin: -1px !important;
    overflow: hidden !important;
    padding: 0 !important;
    position: absolute !important;
    width: 1px !important;
    white-space: nowrap !important;
  }
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function D4(t){return t.replace(/-[a-z]/gu,e=>e[1].toUpperCase())}var e1={};function x(t,e="25.2.9"){if(Object.defineProperty(t,"version",{get(){return e}}),t.experimental){let H=typeof t.experimental=="string"?t.experimental:`${D4(t.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[H]&&!e1[H]){e1[H]=new Set,e1[H].add(t),Object.defineProperty(window.Vaadin.featureFlags,H,{get(){return e1[H].size===0},set(V){V&&e1[H].size>0&&(e1[H].forEach(r=>{customElements.define(r.is,r)}),e1[H].clear())}});return}else if(e1[H]){e1[H].add(t);return}}let C=customElements.get(t.is);if(!C)customElements.define(t.is,t);else{let H=C.version;H&&t.version&&H===t.version?console.warn(`The component ${t.is} has been loaded twice`):console.error(`Tried to define ${t.is} version ${t.version} when version ${C.version} is already in use. Something will probably break.`)}}function l0(t){let e=[];for(;t;){if(t.nodeType===Node.DOCUMENT_NODE){e.push(t);break}if(t.nodeType===Node.DOCUMENT_FRAGMENT_NODE){e.push(t),t=t.host;continue}if(t.assignedSlot){t=t.assignedSlot;continue}t=t.parentNode}return e}function R5(t,e){return e?e.closest?.(t)||R5(t,e.getRootNode().host):null}function R2(t){return t?new Set(t.split(" ")):new Set}function r2(t){return t?[...t].join(" "):""}function E5(t,e,C){let H=R2(t.getAttribute(e));H.add(C),t.setAttribute(e,r2(H))}function A0(t,e,C){let H=R2(t.getAttribute(e));if(H.delete(C),H.size===0){t.removeAttribute(e);return}t.setAttribute(e,r2(H))}function E2(t){return t.nodeType===Node.TEXT_NODE&&t.textContent.trim()===""}var $4=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,B2=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function N4(){function t(){return!0}return p0(t)}function z4(){try{return W4()?!0:U4()?B2?!G4():!N4():!1}catch{return!1}}function W4(){return localStorage.getItem("vaadin.developmentmode.force")}function U4(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function G4(){return!!(B2&&Object.keys(B2).map(e=>B2[e]).filter(e=>e.productionMode).length>0)}function p0(t,e){if(typeof t!="function")return;let C=$4.exec(t.toString());if(C)try{t=new Function(C[1])}catch(H){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",H)}return t(e)}window.Vaadin=window.Vaadin||{};var B5=function(t,e){if(window.Vaadin.developmentMode)return p0(t,e)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=z4());function j4(){}var m0=function(){if(typeof B5=="function")return B5(j4)};var H1=[];function F5(t,e,C=t.getAttribute("dir")){e?t.setAttribute("dir",e):C!=null&&t.removeAttribute("dir")}function I5(){return document.documentElement.getAttribute("dir")}function q4(){let t=I5();H1.forEach(e=>{F5(e,t)})}var Q4=new MutationObserver(q4);Q4.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var k=t=>class extends t{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:C=>C||"",toAttribute:C=>C===""?null:C}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),F5(this,I5(),null))}attributeChangedCallback(C,H,V){if(super.attributeChangedCallback(C,H,V),C!=="dir")return;let r=I5(),L=V===r&&H1.indexOf(this)===-1,i=!V&&H&&H1.indexOf(this)===-1;L||i?(this.__subscribe(),F5(this,r,V)):V!==r&&H===r&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=H1.includes(this),this.__unsubscribe()}_valueToNodeAttribute(C,H,V){V==="dir"&&H===""&&!C.hasAttribute("dir")||super._valueToNodeAttribute(C,H,V)}_attributeToProperty(C,H,V){C==="dir"&&!H?this.dir="":super._attributeToProperty(C,H,V)}__subscribe(){H1.includes(this)||H1.push(this)}__unsubscribe(){H1.includes(this)&&H1.splice(H1.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){m0()};var D5,c0=new Set,T=t=>class extends k(t){static _ensureRegistrations(){let{is:C}=this;if(C&&!c0.has(C)){window.Vaadin.registrations.push(this),c0.add(C);let H=window.Vaadin.developmentModeCallback;H&&(D5=h.debounce(D5,y2,()=>{H["vaadin-usage-statistics"]()}),O2(D5))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var u0=new WeakMap;function K4(t,e){let C=e;for(;C;){if(u0.get(C)===t)return!0;C=Object.getPrototypeOf(C)}return!1}function O(t){return e=>{if(K4(t,e))return e;let C=t(e);return u0.set(C,t),C}}function f1(t,e){return t.split(".").reduce((C,H)=>C?C[H]:void 0,e)}function v0(t,e,C){let H=t.split("."),V=H.pop(),r=H.reduce((L,i)=>L[i],C);r[V]=e}var $5={},X4=/([A-Z])/gu;function h0(t){return $5[t]||($5[t]=t.replace(X4,"-$1").toLowerCase()),$5[t]}function x0(t){return t[0].toUpperCase()+t.substring(1)}function N5(t){let[e,C]=t.split("("),H=C.replace(")","").split(",").map(V=>V.trim());return{method:e,observerProps:H}}function z5(t,e){return Object.prototype.hasOwnProperty.call(t,e)||(t[e]=new Map(t[e])),t[e]}var Y4=t=>{class e extends t{static enabledWarnings=[];static createProperty(H,V){[String,Boolean,Number,Array].includes(V)&&(V={type:V}),V?.reflectToAttribute&&(V.reflect=!0),super.createProperty(H,V)}static getOrCreateMap(H){return z5(this,H)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let H=this.getOrCreateMap("__complexObservers");this.observers.forEach(V=>{let{method:r,observerProps:L}=N5(V);H.set(r,L)})}}static addCheckedInitializer(H){super.addInitializer(V=>{V instanceof this&&H(V)})}static getPropertyDescriptor(H,V,r){let L=super.getPropertyDescriptor(H,V,r),i=L;if(this.getOrCreateMap("__propKeys").set(H,V),r.sync&&(i={get:L.get,set(o){let a=this[H];h2(o,a)&&(this[V]=o,this.requestUpdate(H,a,r),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),r.readOnly){let o=i.set;this.addCheckedInitializer(a=>{a[`_set${x0(H)}`]=function(M){o.call(a,M)}}),i={get:i.get,set(){},configurable:!0,enumerable:!0}}if("value"in r&&this.addCheckedInitializer(o=>{let a=typeof r.value=="function"?r.value.call(o):r.value;r.readOnly?o[`_set${x0(H)}`](a):o[H]=a}),r.observer){let o=r.observer;this.getOrCreateMap("__observers").set(H,o),this.addCheckedInitializer(a=>{a[o]||console.warn(`observer method ${o} not defined`)})}if(r.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let o=this.__notifyProps;this.__notifyProps=new Set(o)}this.__notifyProps.add(H)}if(r.computed){let o=`__assignComputed${H}`,a=N5(r.computed);this.prototype[o]=function(...M){this[H]=this[a.method](...M)},this.getOrCreateMap("__computedObservers").set(o,a.observerProps)}return r.attribute||(r.attribute=h0(H)),i}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:H}=this.constructor;!this.hasUpdated&&!H.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(H=>{this.$[H.id]=H})}ready(){}willUpdate(H){this.constructor.__computedObservers&&this.__runComplexObservers(H,this.constructor.__computedObservers)}updated(H){let V=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(H,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(H,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(H,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(H,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(H,this.constructor.__notifyProps),V||this.ready()}setProperties(H){Object.entries(H).forEach(([V,r])=>{let L=this.constructor.__propKeys.get(V),i=this[L];this[L]=r,this.requestUpdate(V,i)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(H){let V=z5(this,"__dynamicMethodObservers"),{method:r,observerProps:L}=N5(H);V.set(r,L)}_createPropertyObserver(H,V){z5(this,"__dynamicPropertyObservers").set(V,H)}__runComplexObservers(H,V){V.forEach((r,L)=>{r.some(i=>H.has(i))&&(this[L]?this[L](...r.map(i=>this[i])):console.warn(`observer method ${L} not defined`))})}__runDynamicObservers(H,V){V.forEach((r,L)=>{H.has(r)&&this[L]&&this[L](this[r],H.get(r))})}__runObservers(H,V){H.forEach((r,L)=>{let i=V.get(L);i!==void 0&&this[i]&&this[i](this[L],r)})}__runNotifyProps(H,V){H.forEach((r,L)=>{V.has(L)&&this.dispatchEvent(new CustomEvent(`${h0(L)}-changed`,{detail:{value:this[L]}}))})}_get(H,V){return f1(H,V)}_set(H,V,r){v0(H,V,r)}}return e},f=O(Y4);var j=class{constructor(e,C,H={}){this.target=e,this.callback=C,this.forceInitial=H.forceInitial,this._storedNodes=[],this._isSlot=e instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),H.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let e=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(e.flatMap(C=>C.assignedNodes({flatten:!0})))]}_groupNodesBySlot(e){let C=new Map;return e.forEach(H=>{let V=H.assignedSlot;C.set(V,C.get(V)??[]),C.get(V).push(H)}),C}_collectMovedNodes(e){let C=this._groupNodesBySlot(e),H=this._groupNodesBySlot(this._storedNodes),V=[];return C.forEach((r,L)=>{let i=H.get(L)||[];new Set(i).difference(new Set(r)).size>0||i.forEach((o,a)=>{r.indexOf(o)!==a&&V.push(o)})}),V}_processNodes(){let e=this._collectNodes(),C=e.filter(r=>!this._storedNodes.includes(r)),H=this._storedNodes.filter(r=>!e.includes(r)),V=this._collectMovedNodes(e);(C.length||H.length||V.length||this.forceInitial)&&this.callback({addedNodes:C,currentNodes:e,movedNodes:V,removedNodes:H}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=e}};function F2(t){try{CSS.registerProperty(t)}catch(e){if(e instanceof DOMException&&e.name==="InvalidModificationError")console.warn(`The CSS property ${t.name} has already been registered.`);else throw e}}var f0=(t,...e)=>{let C=document.createElement("style");C.id=t,C.textContent=e.map(H=>H.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",C)};var I2=class t extends EventTarget{#e;#V=new Set;#C;#H=!1;constructor(e){super(),this.#e=e,this.#C=new CSSStyleSheet}#r(e){let{propertyName:C}=e;this.#V.has(C)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:C}}))}observe(e){this.connect(),!this.#V.has(e)&&(this.#V.add(e),this.#C.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#V].join(", ")} !important;
      }
    `))}connect(){this.#H||(this.#e.adoptedStyleSheets.unshift(this.#C),this.#t.addEventListener("transitionstart",e=>this.#r(e)),this.#t.addEventListener("transitionend",e=>this.#r(e)),this.#H=!0)}disconnect(){this.#V.clear(),this.#e.adoptedStyleSheets=this.#e.adoptedStyleSheets.filter(e=>e!==this.#C),this.#t.removeEventListener("transitionstart",this.#r),this.#t.removeEventListener("transitionend",this.#r),this.#H=!1}get#t(){return this.#e.documentElement??this.#e.host}static for(e){return e.__cssPropertyObserver||=new t(e),e.__cssPropertyObserver}};function J4(t){let{baseStyles:e,themeStyles:C,elementStyles:H,lumoInjector:V}=t.constructor,r=t.__lumoStyleSheet;return r?[...V.includeBaseStyles?e??H:[],r,...C??[]]:H}function W5(t){u2(t.shadowRoot,J4(t))}function U5(t,e){t.__lumoStyleSheet=e,W5(t)}function D2(t){t.__lumoStyleSheet=void 0,W5(t)}var Z0=new Set;function G5(t){Z0.has(t)||(Z0.add(t),console.warn(t))}var S0=new WeakMap;function g0(t){try{return t.media.mediaText}catch{return G5('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function C9(t){try{return t.cssRules}catch{return G5('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function _0(t,e={tags:new Map,modules:new Map}){for(let C of C9(t)){if(C instanceof CSSImportRule){let H=g0(C);H.startsWith("lumo_")?e.modules.set(H,[...C.styleSheet.cssRules]):_0(C.styleSheet,e);continue}if(C instanceof CSSMediaRule){let H=g0(C);H.startsWith("lumo_")&&e.modules.set(H,[...C.cssRules]);continue}if(C instanceof CSSStyleRule&&C.cssText.includes("-inject")){for(let H of C.style){let V=H.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!V)continue;let r=C.style.getPropertyValue(H);e.tags.set(V,r.split(",").map(L=>L.trim().replace(/'|"/gu,"")))}continue}}return e}function b0(t){let e=new Map,C=new Map;for(let H of t){let V=S0.get(H);V||(V=_0(H),S0.set(H,V)),e=new Map([...e,...V.tags]),C=new Map([...C,...V.modules])}return{tags:e,modules:C}}function j5(t){return`--_lumo-${t.is}-inject`}var $2=class{#e;#V;#C=new Map;#H=new Map;constructor(e=document){this.#e=e,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#V=I2.for(e),this.#V.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#V.removeEventListener("property-changed",this.handlePropertyChange),this.#C.clear(),this.#H.values().forEach(e=>e.forEach(D2))}forceUpdate(){for(let e of this.#C.keys())this.#t(e)}componentConnected(e){let{lumoInjector:C}=e.constructor,{is:H}=C;this.#H.set(H,this.#H.get(H)??new Set),this.#H.get(H).add(e);let V=this.#C.get(H);if(V){V.cssRules.length>0&&U5(e,V);return}this.#r(H);let r=j5(C);this.#V.observe(r)}componentDisconnected(e){let{is:C}=e.constructor.lumoInjector;this.#H.get(C)?.delete(e),D2(e)}handlePropertyChange(e){let{propertyName:C}=e.detail,H=C.match(/^--_lumo-(.*)-inject$/u)?.[1];H&&this.#t(H)}#r(e){this.#C.set(e,new CSSStyleSheet),this.#t(e)}#t(e){let{tags:C,modules:H}=b0(this.#L),V=(C.get(e)??[]).flatMap(L=>H.get(L)??[]).map(L=>L.cssText).join(`
`),r=this.#C.get(e);r.replaceSync(V),this.#H.get(e)?.forEach(L=>{V?U5(L,r):D2(L)})}get#L(){let e=new Set;for(let C of[this.#e,document])e=e.union(new Set(C.styleSheets)),e=e.union(new Set(C.adoptedStyleSheets));return[...e]}};var y0=new Set;function O0(t){let e=t.getRootNode();return e.host&&e.host.constructor.version?O0(e.host):e}var S=t=>class extends t{static finalize(){super.finalize();let C=j5(this.lumoInjector);this.is&&!y0.has(C)&&(y0.add(C),F2({name:C,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let C=O0(this);C.__lumoInjectorDisabled||this.isConnected&&(C.__lumoInjector||=new $2(C),this.__lumoInjector=C.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};var N2=t=>class extends t{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(C,H,V){super.attributeChangedCallback(C,H,V),C==="theme"&&this._set_theme(V)}};var q5=[],e9=new Set,H9=new Set;function V9(t){return t&&Object.prototype.hasOwnProperty.call(t,"__themes")}function t9(t,e){return(t||"").split(" ").some(C=>new RegExp(`^${C.split("*").join(".*")}$`,"u").test(e))}function r9(t){return t.map(e=>e.cssText).join(`
`)}var L9="vaadin-themable-mixin-style";function i9(t,e){let C=document.createElement("style");C.id=L9,C.textContent=r9(t),e.content.appendChild(C)}function o9(t=""){let e=0;return t.startsWith("lumo-")||t.startsWith("material-")?e=1:t.startsWith("vaadin-")&&(e=2),e}function w0(t){let e=[];return t.include&&[].concat(t.include).forEach(C=>{let H=q5.find(V=>V.moduleId===C);H?e.push(...w0(H),...H.styles):console.warn(`Included moduleId ${C} not found in style registry`)},t.styles),e}function a9(t){let e=`${t}-default-theme`,C=q5.filter(H=>H.moduleId!==e&&t9(H.themeFor,t)).map(H=>({...H,styles:[...w0(H),...H.styles],includePriority:o9(H.moduleId)})).sort((H,V)=>V.includePriority-H.includePriority);return C.length>0?C:q5.filter(H=>H.moduleId===e)}var g=t=>class extends N2(t){constructor(){super(),e9.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&H9.add(this.is),this.elementStyles)return;let C=this.prototype._template;!C||V9(this)||i9(this.getStylesForThis(),C)}static finalizeStyles(C){return this.baseStyles=C?[C].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let C=t.__themes||[],H=Object.getPrototypeOf(this.prototype),V=(H?H.constructor.__themes:[])||[];this.__themes=[...C,...V,...a9(this.is)];let r=this.__themes.flatMap(L=>L.styles);return r.filter((L,i)=>i===r.lastIndexOf(L))}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(t=>{F2({name:t,syntax:"<color>",inherits:!0,initialValue:"transparent"})});f0("vaadin-base",p`
    @layer vaadin.base {
      html {
        /* Background color */
        --vaadin-background-color: light-dark(#fff, #222);

        /* Container colors */
        --vaadin-background-container: color-mix(in oklab, var(--vaadin-text-color) 5%, var(--vaadin-background-color));
        --vaadin-background-container-strong: color-mix(
          in oklab,
          var(--vaadin-text-color) 10%,
          var(--vaadin-background-color)
        );

        /* Border colors */
        --vaadin-border-color-secondary: color-mix(in oklab, var(--vaadin-text-color) 24%, transparent);
        --vaadin-border-color: color-mix(in oklab, var(--vaadin-text-color) 48%, transparent); /* Above 3:1 contrast */

        /* Text colors */
        /* Above 3:1 contrast */
        --vaadin-text-color-disabled: color-mix(in oklab, var(--vaadin-text-color) 48%, transparent);
        /* Above 4.5:1 contrast */
        --vaadin-text-color-secondary: color-mix(in oklab, var(--vaadin-text-color) 68%, transparent);
        /* Above 7:1 contrast */
        --vaadin-text-color: light-dark(#1f1f1f, white);

        /* Padding */
        --vaadin-padding-xs: 6px;
        --vaadin-padding-s: 8px;
        --vaadin-padding-m: 12px;
        --vaadin-padding-l: 16px;
        --vaadin-padding-xl: 24px;
        --vaadin-padding-block-container: var(--vaadin-padding-xs);
        --vaadin-padding-inline-container: var(--vaadin-padding-s);

        /* Gap/spacing */
        --vaadin-gap-xs: 6px;
        --vaadin-gap-s: 8px;
        --vaadin-gap-m: 12px;
        --vaadin-gap-l: 16px;
        --vaadin-gap-xl: 24px;

        /* Border radius */
        --vaadin-radius-s: 3px;
        --vaadin-radius-m: 6px;
        --vaadin-radius-l: 12px;

        /* Focus outline */
        --vaadin-focus-ring-width: 2px;
        --vaadin-focus-ring-color: var(--vaadin-text-color);

        /* Icons, used as mask-image */
        --_vaadin-icon-arrow-up: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>');
        --_vaadin-icon-calendar: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>');
        --_vaadin-icon-checkmark: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>');
        --_vaadin-icon-chevron-down: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>');
        --_vaadin-icon-chevron-right: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>');
        --_vaadin-icon-clock: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/></svg>');
        --_vaadin-icon-cross: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>');
        --_vaadin-icon-drag: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M11 7c0 .82843-.6716 1.5-1.5 1.5C8.67157 8.5 8 7.82843 8 7s.67157-1.5 1.5-1.5c.8284 0 1.5.67157 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5-.82843 0-1.5-.6716-1.5-1.5s.67157-1.5 1.5-1.5c.8284 0 1.5.6716 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5-.82843 0-1.5-.6716-1.5-1.5s.67157-1.5 1.5-1.5c.8284 0 1.5.6716 1.5 1.5Zm5-10c0 .82843-.6716 1.5-1.5 1.5S13 7.82843 13 7s.6716-1.5 1.5-1.5S16 6.17157 16 7Zm0 5c0 .8284-.6716 1.5-1.5 1.5S13 12.8284 13 12s.6716-1.5 1.5-1.5 1.5.6716 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5S13 17.8284 13 17s.6716-1.5 1.5-1.5 1.5.6716 1.5 1.5Z" fill="currentColor"/></svg>');
        --_vaadin-icon-ellipsis: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>');
        --_vaadin-icon-eye: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>');
        --_vaadin-icon-eye-slash: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>');
        --_vaadin-icon-file: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>');
        --_vaadin-icon-fullscreen: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>');
        --_vaadin-icon-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>');
        --_vaadin-icon-link: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>');
        --_vaadin-icon-menu: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>');
        --_vaadin-icon-minus: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>');
        --_vaadin-icon-paper-airplane: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></svg>');
        --_vaadin-icon-pen: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>');
        --_vaadin-icon-play: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" /></svg>');
        --_vaadin-icon-plus: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>');
        --_vaadin-icon-redo: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>');
        --_vaadin-icon-refresh: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M22 10C22 10 19.995 7.26822 18.3662 5.63824C16.7373 4.00827 14.4864 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.1031 21 19.5649 18.2543 20.6482 14.5M22 10V4M22 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        --_vaadin-icon-resize: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M18.5303 7.46967c.2929.29289.2929.76777 0 1.06066L8.53033 18.5304c-.29289.2929-.76777.2929-1.06066 0s-.29289-.7678 0-1.0607L17.4697 7.46967c.2929-.29289.7677-.29289 1.0606 0Zm0 4.50003c.2929.2929.2929.7678 0 1.0607l-5.5 5.5c-.2929.2928-.7677.2928-1.0606 0-.2929-.2929-.2929-.7678 0-1.0607l5.4999-5.5c.2929-.2929.7678-.2929 1.0607 0Zm0 4.5c.2929.2928.2929.7677 0 1.0606l-1 1.0001c-.2929.2928-.7677.2929-1.0606 0-.2929-.2929-.2929-.7678 0-1.0607l1-1c.2929-.2929.7677-.2929 1.0606 0Z" fill="currentColor"/></svg>');
        --_vaadin-icon-slash: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><rect x="13.7812" y="4.22583" width="1.5" height="16" rx="0.75" transform="rotate(20 13.7812 4.22583)" fill="currentColor"/></svg>');
        --_vaadin-icon-sort: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="8" height="12" viewBox="0 0 8 12" fill="none"><path d="M7.49854 6.99951C7.92795 6.99951 8.15791 7.50528 7.87549 7.82861L4.37646 11.8296C4.17728 12.0571 3.82272 12.0571 3.62354 11.8296L0.125488 7.82861C-0.157248 7.50531 0.0719873 6.99956 0.501465 6.99951H7.49854ZM3.62354 0.17041C3.82275 -0.0573875 4.17725 -0.0573848 4.37646 0.17041L7.87549 4.17041C8.15825 4.49373 7.92806 5.00049 7.49854 5.00049L0.501465 4.99951C0.0719873 4.99946 -0.157248 4.49371 0.125488 4.17041L3.62354 0.17041Z" fill="black"/></svg>');
        --_vaadin-icon-undo: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>');
        --_vaadin-icon-upload: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>');
        --_vaadin-icon-user: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>');
        --_vaadin-icon-warn: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>');

        /* Cursors for interactive elements */
        --vaadin-clickable-cursor: pointer;
        --vaadin-disabled-cursor: not-allowed;

        /* Use units so that the values can be used in calc() */
        --safe-area-inset-top: env(safe-area-inset-top, 0px);
        --safe-area-inset-right: env(safe-area-inset-right, 0px);
        --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
        --safe-area-inset-left: env(safe-area-inset-left, 0px);
        --safe-area-inset-inline-start: var(--safe-area-inset-left);
        --safe-area-inset-inline-end: var(--safe-area-inset-right);

        &:dir(rtl) {
          --safe-area-inset-inline-start: var(--safe-area-inset-right);
          --safe-area-inset-inline-end: var(--safe-area-inset-left);
        }
      }

      @supports not (color: hsl(0 0 0)) {
        html {
          --_vaadin-safari-17-deg: 1deg;
        }
      }

      @media (forced-colors: active) {
        html {
          --vaadin-background-color: Canvas;
          --vaadin-border-color: CanvasText;
          --vaadin-border-color-secondary: CanvasText;
          --vaadin-text-color-disabled: CanvasText;
          --vaadin-text-color-secondary: CanvasText;
          --vaadin-text-color: CanvasText;
          --vaadin-icon-color: CanvasText;
          --vaadin-focus-ring-color: Highlight;
        }
      }
    }
  `);var k0=p`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: baseline;
    box-sizing: border-box;
    gap: var(--vaadin-badge-gap, 0.25em);
    padding: var(--vaadin-badge-padding, 0 calc(0.5lh - 0.25em));
    font-size: var(--vaadin-badge-font-size, 0.875rem);
    font-family: var(--vaadin-badge-font-family, inherit);
    font-weight: var(--vaadin-badge-font-weight, 500);
    line-height: var(--vaadin-badge-line-height, 1lh);
    color: var(--vaadin-badge-text-color, var(--vaadin-text-color));
    background: var(--vaadin-badge-background, transparent);
    border: var(--vaadin-badge-border-width, 1px) solid var(--vaadin-badge-border-color, var(--vaadin-border-color));
    border-radius: var(--vaadin-badge-border-radius, 100vh);
    min-width: calc(1lh + var(--vaadin-badge-border-width, 1px) * 2);
    white-space: nowrap;
    --vaadin-icon-size: 1em;
    /* prevent from stretching */
    height: round(1lh + var(--vaadin-badge-border-width, 1px) * 2, 0.125rem);
    flex: none;
    /* Only reserve 1lh of space (treat border as an outline) */
    margin: calc(var(--vaadin-badge-border-width, 1px) * -1);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='content'] {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host(:not([has-icon])) [part='icon'],
  :host(:not([has-content])) [part='content'],
  :host(:not([has-number])) [part='number'] {
    display: none;
  }

  :host(:is([theme~='filled'], [theme~='dot'])) {
    background: var(--vaadin-text-color);
    color: var(--vaadin-background-color);
  }

  :host([theme~='icon-only']),
  :host([has-icon]:not([has-content], [has-number])) {
    padding: 0;
  }

  :host([theme~='icon-only']),
  :host([theme~='number-only']) {
    gap: 0;
  }

  :host([theme~='dot']) {
    min-width: 0;
    width: round(0.5em, 0.125rem);
    height: round(0.5em, 0.125rem);
    padding: 0;
    margin: 0;
  }

  @media (forced-colors: active) {
    :host {
      border: 1px solid !important;
    }
  }
`;var Q5=class extends T(g(f(S(c)))){static get is(){return"vaadin-badge"}static get styles(){return[k0,P2]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let e=(this._theme||"").split(" "),C=e.includes("icon-only"),H=e.includes("number-only"),V=e.includes("dot");return n`
      <div part="icon" class="${T2({"sr-only":H||V})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${T2({"sr-only":C||V})}">${this.number}</div>
      <div part="content" class="${T2({"sr-only":H||C||V})}">
        <slot></slot>
      </div>
    `}willUpdate(e){super.willUpdate(e),e.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let e=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new j(e,({currentNodes:H})=>{this.toggleAttribute("has-content",H.filter(V=>!E2(V)).length>0)},{syncInitial:!0});let C=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new j(C,({currentNodes:H})=>{this.toggleAttribute("has-icon",H.length>0)},{syncInitial:!0})}};x(Q5);var M9=0;function z2(){return M9++}var R=class extends EventTarget{static generateId(e,C="default"){return`${C}-${e.localName}-${z2()}`}constructor(e,C,H,V={}){super();let{initializer:r,multiple:L,observe:i,useUniqueId:o,uniqueIdPrefix:a}=V;this.host=e,this.slotName=C,this.tagName=H,this.observe=typeof i=="boolean"?i:!0,this.multiple=typeof L=="boolean"?L:!1,this.slotInitializer=r,L&&(this.nodes=[]),o&&(this.defaultId=this.constructor.generateId(e,a||C))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let e=this.getSlotChild();e?(this.node=e,this.initAddedNode(e)):(e=this.attachDefaultNode(),this.initNode(e))}initMultiple(){let e=this.getSlotChildren();if(e.length===0){let C=this.attachDefaultNode();C&&(this.nodes=[C],this.initNode(C))}else this.nodes=e,e.forEach(C=>{this.initAddedNode(C)})}attachDefaultNode(){let{host:e,slotName:C,tagName:H}=this,V=this.defaultNode;return!V&&H&&(V=document.createElement(H),V instanceof Element&&(C!==""&&V.setAttribute("slot",C),this.defaultNode=V)),V&&(this.node=V,e.appendChild(V)),V}getSlotChildren(){let{slotName:e}=this;return Array.from(this.host.childNodes).filter(C=>C.nodeType===Node.ELEMENT_NODE&&C.hasAttribute("data-slot-ignore")?!1:C.nodeType===Node.ELEMENT_NODE&&C.slot===e||C.nodeType===Node.TEXT_NODE&&C.textContent.trim()&&e==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(e){let{slotInitializer:C}=this;C&&C(e,this.host)}initCustomNode(e){}teardownNode(e){}initAddedNode(e){e!==this.defaultNode&&(this.initCustomNode(e),this.initNode(e))}observeSlot(){let{slotName:e}=this,C=e===""?"slot:not([name])":`slot[name=${e}]`,H=this.host.shadowRoot.querySelector(C);this.__slotObserver=new j(H,({addedNodes:V,removedNodes:r})=>{let L=this.multiple?this.nodes:[this.node],i=V.filter(o=>!E2(o)&&!L.includes(o)&&!(o.nodeType===Node.ELEMENT_NODE&&o.hasAttribute("data-slot-ignore")));r.length&&(this.nodes=L.filter(o=>!r.includes(o)),r.forEach(o=>{this.teardownNode(o)})),i?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...L,...i].filter(o=>o!==this.defaultNode),i.forEach(o=>{this.initAddedNode(o)})):(this.node&&this.node.remove(),this.node=i[0],this.initAddedNode(this.node)))})}};var I=class extends R{constructor(e){super(e,"tooltip"),this.setTarget(e),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(e){e.target=this.target,this.ariaTarget!==void 0&&(e.ariaTarget=this.ariaTarget),this.context!==void 0&&(e.context=this.context),this.manual!==void 0&&(e.manual=this.manual),this.position!==void 0&&(e._position=this.position),this.shouldShow!==void 0&&(e.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(e),e.addEventListener("content-changed",this.__onContentChange)}teardownNode(e){this.manual||this.host.removeAttribute("has-tooltip"),e.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(e){this.ariaTarget=e;let C=this.node;C&&(C.ariaTarget=e)}setContext(e){this.context=e;let C=this.node;C&&(C.context=e)}setManual(e){this.manual=e;let C=this.node;C&&(C.manual=e)}setPosition(e){this.position=e;let C=this.node;C&&(C._position=e)}setShouldShow(e){this.shouldShow=e;let C=this.node;C&&(C.shouldShow=e)}setTarget(e){this.target=e;let C=this.node;C&&(C.target=e)}open(e){let C=this.node;C?.isConnected&&C._stateController.open(e)}close(e){let C=this.node;C&&C._stateController.close(e)}__onContentChange(e){this.__notifyChange(e.target)}__notifyChange(e){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:e}}))}};var T0=p`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: var(--vaadin-button-gap, 0 var(--vaadin-gap-s));
    white-space: var(--vaadin-button-label-wrap, normal);
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
    cursor: var(--vaadin-clickable-cursor);
    box-sizing: border-box;
    flex-shrink: 0;
    height: var(--vaadin-button-height, fit-content);
    margin: var(--vaadin-button-margin, 0);
    padding: var(--vaadin-button-padding, var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container));
    font-family: var(--vaadin-button-font-family, inherit);
    font-size: var(--vaadin-button-font-size, inherit);
    line-height: var(--vaadin-button-line-height, inherit);
    font-weight: var(--vaadin-button-font-weight, 500);
    color: var(--vaadin-button-text-color, var(--vaadin-text-color));
    background: var(--vaadin-button-background, var(--vaadin-background-container));
    background-origin: border-box;
    border: var(--vaadin-button-border-width, 1px) solid
      var(--vaadin-button-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--vaadin-button-border-radius, var(--vaadin-radius-m));
    touch-action: manipulation;
  }

  :host([hidden]) {
    display: none !important;
  }

  .vaadin-button-container,
  [part='prefix'],
  [part='suffix'] {
    display: contents;
  }

  [part='label'] {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host(:is([focus-ring], :focus-visible)) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
  }

  :host([theme~='primary']) {
    --vaadin-button-background: var(--vaadin-text-color);
    --vaadin-button-text-color: var(--vaadin-background-color);
    --vaadin-button-border-color: transparent;
  }

  :host([theme~='tertiary']) {
    background: transparent;
    border-color: transparent;
  }

  :host([disabled]) {
    pointer-events: var(--_vaadin-button-disabled-pointer-events, none);
    cursor: var(--vaadin-disabled-cursor);
    opacity: 0.5;
  }

  :host([disabled][theme~='primary']) {
    --vaadin-button-text-color: var(--vaadin-background-container-strong);
    --vaadin-button-background: var(--vaadin-text-color-disabled);
  }

  @media (forced-colors: active) {
    :host {
      --vaadin-button-border-width: 1px;
      --vaadin-button-background: ButtonFace;
      --vaadin-button-text-color: ButtonText;
    }

    :host([theme~='primary']) {
      forced-color-adjust: none;
      --vaadin-button-background: CanvasText;
      --vaadin-button-text-color: Canvas;
      --vaadin-icon-color: Canvas;
    }

    ::slotted(*) {
      forced-color-adjust: auto;
    }

    :host([disabled]) {
      --vaadin-button-background: transparent !important;
      --vaadin-button-border-color: GrayText !important;
      --vaadin-button-text-color: GrayText !important;
      opacity: 1;
    }
  }
`;var n9=!1,s9=t=>t,C3=typeof document.head.style.touchAction=="string",Y5="__polymerGestures",K5="__polymerGesturesHandled",J5="__polymerGesturesTouchAction",P0=25,R0=5,d9=2,l9=["mousedown","mousemove","mouseup","click"],A9=[0,1,4,2],p9=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function e3(t){return l9.indexOf(t)>-1}var F0=!1;(function(){try{let t=Object.defineProperty({},"passive",{get(){F0=!0}});window.addEventListener("test",null,t),window.removeEventListener("test",null,t)}catch{}})();function m9(t){if(!(e3(t)||t==="touchend")&&C3&&F0&&n9)return{passive:!0}}var c9=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),u9={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function S1(t){let e=t.type;if(!e3(e))return!1;if(e==="mousemove"){let H=t.buttons??1;return t instanceof window.MouseEvent&&!p9&&(H=A9[t.which]||0),!!(H&1)}return(t.button??0)===0}function v9(t){if(t.type==="click"){if(t.detail===0)return!0;let e=a1(t);if(!e.nodeType||e.nodeType!==Node.ELEMENT_NODE)return!0;let C=e.getBoundingClientRect(),H=t.pageX,V=t.pageY;return!(H>=C.left&&H<=C.right&&V>=C.top&&V<=C.bottom)}return!1}var V1={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function h9(t){let e="auto",C=D0(t);for(let H=0,V;H<C.length;H++)if(V=C[H],V[J5]){e=V[J5];break}return e}function I0(t,e,C){t.movefn=e,t.upfn=C,document.addEventListener("mousemove",e),document.addEventListener("mouseup",C)}function T1(t){document.removeEventListener("mousemove",t.movefn),document.removeEventListener("mouseup",t.upfn),t.movefn=null,t.upfn=null}var D0=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:t=>t.composedPath&&t.composedPath()||[],H3={},Z1=[];function x9(t,e){let C=document.elementFromPoint(t,e),H=C;for(;H?.shadowRoot&&!window.ShadyDOM;){let V=H;if(H=H.shadowRoot.elementFromPoint(t,e),V===H)break;H&&(C=H)}return C}function a1(t){let e=D0(t);return e.length>0?e[0]:t.target}function f9(t){let e=t.type,H=t.currentTarget[Y5];if(!H)return;let V=H[e];if(!V)return;if(!t[K5]&&(t[K5]={},e.startsWith("touch"))){let L=t.changedTouches[0];if(e==="touchstart"&&t.touches.length===1&&(V1.touch.id=L.identifier),V1.touch.id!==L.identifier)return;C3||(e==="touchstart"||e==="touchmove")&&Z9(t)}let r=t[K5];if(!r.skip){for(let L=0,i;L<Z1.length;L++)i=Z1[L],V[i.name]&&!r[i.name]&&i.flow&&i.flow.start.indexOf(t.type)>-1&&i.reset&&i.reset();for(let L=0,i;L<Z1.length;L++)i=Z1[L],V[i.name]&&!r[i.name]&&(r[i.name]=!0,i[e](t))}}function Z9(t){let e=t.changedTouches[0],C=t.type;if(C==="touchstart")V1.touch.x=e.clientX,V1.touch.y=e.clientY,V1.touch.scrollDecided=!1;else if(C==="touchmove"){if(V1.touch.scrollDecided)return;V1.touch.scrollDecided=!0;let H=h9(t),V=!1,r=Math.abs(V1.touch.x-e.clientX),L=Math.abs(V1.touch.y-e.clientY);t.cancelable&&(H==="none"?V=!0:H==="pan-x"?V=L>r:H==="pan-y"&&(V=r>L)),V?t.preventDefault():W2("track")}}function g1(t,e,C){return H3[e]?(S9(t,e,C),!0):!1}function S9(t,e,C){let H=H3[e],V=H.deps,r=H.name,L=t[Y5];L||(t[Y5]=L={});for(let i=0,o,a;i<V.length;i++)o=V[i],!(c9&&e3(o)&&o!=="click")&&(a=L[o],a||(L[o]=a={_count:0}),a._count===0&&t.addEventListener(o,f9,m9(o)),a[r]=(a[r]||0)+1,a._count=(a._count||0)+1);t.addEventListener(e,C),H.touchAction&&U2(t,H.touchAction)}function V3(t){Z1.push(t),t.emits.forEach(e=>{H3[e]=t})}function g9(t){for(let e=0,C;e<Z1.length;e++){C=Z1[e];for(let H=0,V;H<C.emits.length;H++)if(V=C.emits[H],V===t)return C}return null}function U2(t,e){C3&&t instanceof HTMLElement&&y.run(()=>{t.style.touchAction=e}),t[J5]=e}function t3(t,e,C){let H=new Event(e,{bubbles:!0,cancelable:!0,composed:!0});if(H.detail=C,s9(t).dispatchEvent(H),H.defaultPrevented){let V=C.preventer||C.sourceEvent;V?.preventDefault&&V.preventDefault()}}function W2(t){let e=g9(t);e.info&&(e.info.prevent=!0)}V3({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){T1(this.info)},mousedown(t){if(!S1(t))return;let e=a1(t),C=this,H=r=>{S1(r)||(L2("up",e,r),T1(C.info))},V=r=>{S1(r)&&L2("up",e,r),T1(C.info)};I0(this.info,H,V),L2("down",e,t)},touchstart(t){L2("down",a1(t),t.changedTouches[0],t)},touchend(t){L2("up",a1(t),t.changedTouches[0],t)}});function L2(t,e,C,H){e&&t3(e,t,{x:C.clientX,y:C.clientY,sourceEvent:C,preventer:H,prevent(V){return W2(V)}})}V3({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(t){this.moves.length>d9&&this.moves.shift(),this.moves.push(t)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,T1(this.info)},mousedown(t){if(!S1(t))return;let e=a1(t),C=this,H=r=>{let L=r.clientX,i=r.clientY;E0(C.info,L,i)&&(C.info.state=C.info.started?r.type==="mouseup"?"end":"track":"start",C.info.state==="start"&&W2("tap"),C.info.addMove({x:L,y:i}),S1(r)||(C.info.state="end",T1(C.info)),e&&X5(C.info,e,r),C.info.started=!0)},V=r=>{C.info.started&&H(r),T1(C.info)};I0(this.info,H,V),this.info.x=t.clientX,this.info.y=t.clientY},touchstart(t){let e=t.changedTouches[0];this.info.x=e.clientX,this.info.y=e.clientY},touchmove(t){let e=a1(t),C=t.changedTouches[0],H=C.clientX,V=C.clientY;E0(this.info,H,V)&&(this.info.state==="start"&&W2("tap"),this.info.addMove({x:H,y:V}),X5(this.info,e,C),this.info.state="track",this.info.started=!0)},touchend(t){let e=a1(t),C=t.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:C.clientX,y:C.clientY}),X5(this.info,e,C))}});function E0(t,e,C){if(t.prevent)return!1;if(t.started)return!0;let H=Math.abs(t.x-e),V=Math.abs(t.y-C);return H>=R0||V>=R0}function X5(t,e,C){if(!e)return;let H=t.moves[t.moves.length-2],V=t.moves[t.moves.length-1],r=V.x-t.x,L=V.y-t.y,i,o=0;H&&(i=V.x-H.x,o=V.y-H.y),t3(e,"track",{state:t.state,x:C.clientX,y:C.clientY,dx:r,dy:L,ddx:i,ddy:o,sourceEvent:C,hover(){return x9(C.clientX,C.clientY)}})}V3({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(t){S1(t)&&(this.info.x=t.clientX,this.info.y=t.clientY)},click(t){S1(t)&&B0(this.info,t)},touchstart(t){let e=t.changedTouches[0];this.info.x=e.clientX,this.info.y=e.clientY},touchend(t){B0(this.info,t.changedTouches[0],t)}});function B0(t,e,C){let H=Math.abs(e.clientX-t.x),V=Math.abs(e.clientY-t.y),r=a1(C||e);!r||u9[r.localName]&&r.hasAttribute("disabled")||(isNaN(H)||isNaN(V)||H<=P0&&V<=P0||v9(e))&&(t.prevent||t3(r,"tap",{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:C}))}var _9=t=>class extends t{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(C){this._setAriaDisabled(C)}_setAriaDisabled(C){C?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},P1=O(_9);var b9=t=>class extends t{ready(){super.ready(),this.addEventListener("keydown",C=>{this._onKeyDown(C)}),this.addEventListener("keyup",C=>{this._onKeyUp(C)})}_onKeyDown(C){switch(C.key){case"Enter":this._onEnter(C);break;case"Escape":this._onEscape(C);break;default:break}}_onKeyUp(C){}_onEnter(C){}_onEscape(C){}},K=O(b9);var R1=t=>class extends P1(K(t)){get _activeKeys(){return[" "]}ready(){super.ready(),g1(this,"down",C=>{this._shouldSetActive(C)&&this._setActive(!0)}),g1(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(C){return!this.disabled}_onKeyDown(C){super._onKeyDown(C),this._shouldSetActive(C)&&this._activeKeys.includes(C.key)&&(this._setActive(!0),document.addEventListener("keyup",H=>{this._activeKeys.includes(H.key)&&this._setActive(!1)},{once:!0}))}_setActive(C){this.toggleAttribute("active",C)}};var L3=!1;window.addEventListener("keydown",()=>{L3=!0},{capture:!0});window.addEventListener("mousedown",()=>{L3=!1},{capture:!0});function i2(){let t=document.activeElement||document.body;for(;t.shadowRoot&&t.shadowRoot.activeElement;)t=t.shadowRoot.activeElement;return t}function X(){return L3}function $0(t){let e=t.style;if(e.visibility==="hidden"||e.display==="none")return!0;let C=window.getComputedStyle(t);return C.visibility==="hidden"||C.display==="none"}function y9(t,e){let C=Math.max(t.tabIndex,0),H=Math.max(e.tabIndex,0);return C===0||H===0?H>C:C>H}function O9(t,e){let C=[];for(;t.length>0&&e.length>0;)y9(t[0],e[0])?C.push(e.shift()):C.push(t.shift());return C.concat(t,e)}function r3(t){let e=t.length;if(e<2)return t;let C=Math.ceil(e/2),H=r3(t.slice(0,C)),V=r3(t.slice(C));return O9(H,V)}function t1(t){return t.checkVisibility?!t.checkVisibility({visibilityProperty:!0}):t.offsetParent===null&&t.clientWidth===0&&t.clientHeight===0?!0:$0(t)}function i3(t){return t.matches('[tabindex="-1"]')?!1:t.matches("input, select, textarea, button, object")?t.matches(":not([disabled])"):t.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function E1(t){return t.getRootNode().activeElement===t}function w9(t){if(!i3(t))return-1;let e=t.getAttribute("tabindex")||0;return Number(e)}function N0(t,e){if(t.nodeType!==Node.ELEMENT_NODE||$0(t))return!1;let C=t,H=w9(C),V=H>0;H>=0&&e.push(C);let r=[];return C.localName==="slot"?r=C.assignedNodes({flatten:!0}):r=(C.shadowRoot||C).children,[...r].forEach(L=>{V=N0(L,e)||V}),V}function z0(t){let e=[];return N0(t,e)?r3(e):e}var k9=t=>class extends t{get _keyboardActive(){return X()}ready(){this.addEventListener("focusin",C=>{this._shouldSetFocus(C)&&this._setFocused(!0)}),this.addEventListener("focusout",C=>{this._shouldRemoveFocus(C)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(C){super.focus(C),C?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(C){this.toggleAttribute("focused",C),this.toggleAttribute("focus-ring",C&&this._keyboardActive)}_shouldSetFocus(C){return!0}_shouldRemoveFocus(C){return!0}},B1=O(k9);var F1=t=>class extends P1(t){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(C,H){super._disabledChanged(C,H),!this.__shouldAllowFocusWhenDisabled()&&(C?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):H&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(C){this.__shouldAllowFocusWhenDisabled()||this.disabled&&C!==-1&&(this._lastTabIndex=C,this.setAttribute("tabindex","-1"))}focus(C){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(C)}__shouldAllowFocusWhenDisabled(){return!1}};var T9=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],I1=t=>class extends R1(F1(B1(t))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),T9.forEach(C=>{this.addEventListener(C,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(C){super._onKeyDown(C),!(C.altKey||C.shiftKey||C.ctrlKey||C.metaKey)&&this._activeKeys.includes(C.key)&&(C.preventDefault(),this.click())}__onInteractionEvent(C){this.__shouldSuppressInteractionEvent(C)&&C.stopImmediatePropagation()}__shouldSuppressInteractionEvent(C){return this.disabled}};var o3=class extends I1(T(g(f(S(c))))){static get is(){return"vaadin-button"}static get styles(){return T0}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return n`
      <div class="vaadin-button-container">
        <span part="prefix" aria-hidden="true">
          <slot name="prefix"></slot>
        </span>
        <span part="label">
          <slot></slot>
        </span>
        <span part="suffix" aria-hidden="true">
          <slot name="suffix"></slot>
        </span>

        <slot name="tooltip"></slot>
      </div>
    `}ready(){super.ready(),this._tooltipController=new I(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};x(o3);var W0=(t,e=t)=>p`
  :host {
    align-items: baseline;
    column-gap: var(--vaadin-${m(e)}-gap, var(--vaadin-gap-s));
    grid-template: none;
    grid-template-columns: auto 1fr;
    grid-template-rows: repeat(auto-fill, minmax(0, max-content));
    -webkit-tap-highlight-color: transparent;
    --_cursor: var(--vaadin-clickable-cursor);
  }

  :host([disabled]) {
    --_cursor: var(--vaadin-disabled-cursor);
  }

  :host(:not([has-label])) {
    column-gap: 0;
  }

  [part='${m(t)}'],
  ::slotted(input),
  [part='label'],
  ::slotted(label) {
    grid-row: 1;
  }

  [part='label'],
  ::slotted(label) {
    font-size: var(--vaadin-${m(e)}-label-font-size, var(--vaadin-input-field-label-font-size, inherit));
    line-height: var(--vaadin-${m(e)}-label-line-height, var(--vaadin-input-field-label-line-height, inherit));
    font-weight: var(--vaadin-${m(e)}-label-font-weight, var(--vaadin-input-field-label-font-weight, 500));
    color: var(--vaadin-${m(e)}-label-color, var(--vaadin-input-field-label-color, var(--vaadin-text-color)));
    word-break: break-word;
    cursor: var(--_cursor);
  }

  [part='${m(t)}'],
  ::slotted(input) {
    grid-column: 1;
  }

  [part='label'],
  [part='helper-text'],
  [part='error-message'] {
    margin-bottom: 0;
    grid-column: 2;
    width: auto;
    min-width: auto;
  }

  [part='helper-text'],
  [part='error-message'] {
    margin-top: var(--_gap-s);
    grid-row: auto;
  }

  /* Baseline vertical alignment */
  :host::before {
    grid-row: 1;
    margin: 0;
    padding: 0;
    border: 0;
  }

  /* visually hidden */
  ::slotted(input) {
    cursor: inherit;
    align-self: stretch;
    appearance: none;
    cursor: var(--_cursor);
    /* Ensure minimum click target (WCAG) */
    margin: min(0px, (24px - 100%) / -2) !important;
    /* Extend the input to cover the gap between the checkbox/radio and label */
    margin-inline-end: calc(min(0px, (24px - 100%) / -2) - var(--vaadin-${m(e)}-gap, var(--vaadin-gap-s))) !important;
  }

  /* Control container (checkbox, radio button) */
  [part='${m(t)}'] {
    background: var(--vaadin-${m(e)}-background, var(--vaadin-background-color));
    border-color: var(--vaadin-${m(e)}-border-color, var(--vaadin-input-field-border-color, var(--vaadin-border-color)));
    border-radius: var(--vaadin-${m(e)}-border-radius, var(--vaadin-radius-s));
    border-style: var(--_border-style, solid);
    --_border-width: var(--vaadin-${m(e)}-border-width, var(--vaadin-input-field-border-width, 1px));
    border-width: var(--_border-width);
    box-sizing: border-box;
    --_color: var(--vaadin-${m(e)}-marker-color, var(--vaadin-${m(e)}-background, var(--vaadin-background-color)));
    color: var(--_color);
    height: var(--vaadin-${m(e)}-size, 1lh);
    width: var(--vaadin-${m(e)}-size, 1lh);
    position: relative;
    cursor: var(--_cursor);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host(:is([checked], [indeterminate])) {
    --vaadin-${m(e)}-background: var(--vaadin-text-color);
    --vaadin-${m(e)}-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-${m(e)}-background: var(--vaadin-input-field-disabled-background, var(--vaadin-background-container-strong));
    --vaadin-${m(e)}-border-color: transparent;
    --vaadin-${m(e)}-marker-color: var(--vaadin-text-color-disabled);
  }

  /* Focus ring */
  :host([focus-ring]) [part='${m(t)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${m(t)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${m(t)}'] {
    --vaadin-${m(e)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${m(t)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${m(e)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${m(t)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${m(e)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${m(t)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${m(t)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${m(t)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${m(e)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${m(t)}']::after {
      background: GrayText !important;
    }
  }
`;var G2=p`
  :host {
    --_helper-below-field: initial;
    --_helper-above-field: ;
    --_no-label: initial;
    --_has-label: ;
    --_no-helper: initial;
    --_has-helper: ;
    --_no-error: initial;
    --_has-error: ;
    --_gap: var(--vaadin-input-field-container-gap, var(--vaadin-gap-xs));
    --_gap-s: round(var(--_gap) / 3, 2px);
    display: inline-grid;
    grid-template:
      'label' auto var(--_helper-above-field, 'helper' auto) 'baseline' 0 'input' 1fr var(
        --_helper-below-field,
        'helper' auto
      )
      'error' auto / 100%;
    height: fit-content;
    outline: none;
    cursor: default;
    -webkit-tap-highlight-color: transparent;
  }

  :host([has-label]) {
    --_has-label: initial;
    --_no-label: ;
  }

  :host([has-helper]) {
    --_has-helper: initial;
    --_no-helper: ;
  }

  :host([has-error-message]) {
    --_has-error: initial;
    --_no-error: ;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-label])) [part='label'],
  :host(:not([has-helper])) [part='helper-text'],
  :host(:not([has-error-message])) [part='error-message'] {
    display: none;
  }

  /* Baseline alignment guide */
  :host::before {
    content: '\\2003' / '';
    grid-column: 1;
    grid-row: var(--_has-label, label / baseline) var(--_no-label, label / input);
    align-self: var(--_has-label, end) var(--_no-label, start);
    font-size: var(--vaadin-input-field-value-font-size, inherit);
    line-height: var(--vaadin-input-field-value-line-height, inherit);
    padding: var(
      --vaadin-input-field-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    border: var(--vaadin-input-field-border-width, 1px) solid transparent;
    pointer-events: none;
    margin-bottom: var(--_no-label, 0)
      var(
        --_has-label,
        calc(
          var(
              --vaadin-field-baseline-input-height,
              (1lh + var(--vaadin-padding-block-container) * 2 + var(--vaadin-input-field-border-width, 1px) * 2)
            ) *
            -1
        )
      );
  }

  [class$='container'] {
    display: contents;
  }

  [part] {
    grid-column: 1;
  }

  [part='label'] {
    font-size: var(--vaadin-input-field-label-font-size, inherit);
    line-height: var(--vaadin-input-field-label-line-height, inherit);
    font-weight: var(--vaadin-input-field-label-font-weight, 500);
    color: var(--vaadin-input-field-label-color, var(--vaadin-text-color));
    word-break: break-word;
    position: relative;
    grid-area: label;
    margin-bottom: var(--_helper-below-field, var(--_gap)) var(--_helper-above-field, var(--_no-helper, var(--_gap)));
  }

  ::slotted(label) {
    cursor: inherit;
  }

  :host([disabled]) [part='label'],
  :host([disabled]) ::slotted(label) {
    opacity: 0.5;
  }

  :host([disabled]) [part='label'] ::slotted(label) {
    opacity: 1;
  }

  :host([required]) [part='label'] {
    padding-inline-end: 1em;
  }

  [part='required-indicator'] {
    display: inline-block;
    position: absolute;
    width: 1em;
    text-align: center;
    color: var(--vaadin-input-field-required-indicator-color, var(--vaadin-text-color-secondary));
  }

  [part='required-indicator']::after {
    content: var(--vaadin-input-field-required-indicator, '*');
  }

  :host(:not([required])) [part='required-indicator'] {
    display: none;
  }

  [part='label'],
  [part='helper-text'],
  [part='error-message'] {
    width: min-content;
    min-width: 100%;
    box-sizing: border-box;
  }

  [part='input-field'],
  [part='group-field'],
  [part='input-fields'] {
    grid-area: input;
  }

  [part='input-field'] {
    width: var(--vaadin-field-default-width, 12em);
    max-width: 100%;
    min-width: 100%;
  }

  :host([readonly]) [part='input-field'] {
    cursor: default;
  }

  :host([disabled]) [part='input-field'] {
    cursor: var(--vaadin-disabled-cursor);
  }

  [part='helper-text'] {
    font-size: var(--vaadin-input-field-helper-font-size, inherit);
    line-height: var(--vaadin-input-field-helper-line-height, inherit);
    font-weight: var(--vaadin-input-field-helper-font-weight, 400);
    color: var(--vaadin-input-field-helper-color, var(--vaadin-text-color-secondary));
    grid-area: helper;
    margin-top: var(--_helper-above-field, var(--_gap-s)) var(--_helper-below-field, var(--_gap));
    margin-bottom: var(--_helper-above-field, var(--_gap));
  }

  [part='error-message'] {
    font-size: var(--vaadin-input-field-error-font-size, inherit);
    line-height: var(--vaadin-input-field-error-line-height, inherit);
    font-weight: var(--vaadin-input-field-error-font-weight, 400);
    color: var(--vaadin-input-field-error-color, var(--vaadin-text-color));
    display: flex;
    gap: var(--vaadin-gap-xs);
    grid-area: error;
    margin-top: var(--_has-helper, var(--_helper-below-field, var(--_gap-s)) var(--_helper-above-field, var(--_gap)))
      var(--_no-helper, var(--_gap));
  }

  [part='error-message']::before {
    content: '';
    display: inline-block;
    flex: none;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-warn) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    background: currentColor;
  }

  :host([theme~='helper-above-field']) {
    --_helper-above-field: initial;
    --_helper-below-field: ;
  }

  @media (forced-colors: active) {
    [part='error-message']::before {
      background: CanvasText;
    }
  }
`;var P9=p`
  [part='checkbox'] {
    color: var(--vaadin-checkbox-checkmark-color, var(--_color));
  }

  [part='checkbox']::after {
    inset: 0;
    mask: var(--_vaadin-icon-checkmark) 50% /
      var(--vaadin-checkbox-checkmark-size, var(--vaadin-checkbox-marker-size, 100%)) no-repeat;
    filter: var(--vaadin-checkbox-checkmark-color, var(--_filter));
  }

  :host([readonly]) {
    --vaadin-checkbox-background: transparent;
    --vaadin-checkbox-border-color: var(--vaadin-border-color);
    --vaadin-checkbox-marker-color: var(--vaadin-text-color);
    --_border-style: dashed;
  }

  :host([indeterminate]) [part='checkbox']::after {
    mask-image: var(--_vaadin-icon-minus);
  }
`,U0=[G2,W0("checkbox"),P9];var R9=t=>class extends B1(F1(t)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(C){this.focusElement&&!this.disabled&&(this.focusElement.focus(),C?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(C,H){C?(C.disabled=this.disabled,this._addFocusListeners(C),this.__forwardTabIndex(this.tabindex)):H&&this._removeFocusListeners(H)}_addFocusListeners(C){C.addEventListener("blur",this._boundOnBlur),C.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(C){C.removeEventListener("blur",this._boundOnBlur),C.removeEventListener("focus",this._boundOnFocus)}_onFocus(C){C.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(C){C.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(C){return C.target===this.focusElement}_shouldRemoveFocus(C){return C.target===this.focusElement}_disabledChanged(C,H){super._disabledChanged(C,H),this.focusElement&&(this.focusElement.disabled=C),C&&this.blur()}_tabindexChanged(C){this.__forwardTabIndex(C)}__forwardTabIndex(C){C!==void 0&&this.focusElement&&(this.focusElement.tabIndex=C,C!==-1&&(this.tabindex=void 0)),this.disabled&&C&&(C!==-1&&(this._lastTabIndex=C),this.tabindex=void 0),C===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},M1=O(R9);var a3=new WeakMap;function E9(t){return a3.has(t)||a3.set(t,new Set),a3.get(t)}function B9(t,e){let C=document.createElement("style");C.textContent=t,e===document?document.head.appendChild(C):e.insertBefore(C,e.firstChild)}var F9=t=>class extends t{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let C=this.getRootNode(),H=E9(C);this.slotStyles.forEach(V=>{H.has(V)||(B9(V,C),H.add(V))})}},j2=O(F9);var I9=t=>class extends t{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(C){C&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(C=>{this._delegateAttribute(C,this[C])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(C=>{this._delegateProperty(C,this[C])})}_delegateAttrsChanged(...C){this.constructor.delegateAttrs.forEach((H,V)=>{this._delegateAttribute(H,C[V])})}_delegatePropsChanged(...C){this.constructor.delegateProps.forEach((H,V)=>{this._delegateProperty(H,C[V])})}_delegateAttribute(C,H){this.stateTarget&&(C==="invalid"&&this._delegateAttribute("aria-invalid",H?"true":!1),typeof H=="boolean"?this.stateTarget.toggleAttribute(C,H):H?this.stateTarget.setAttribute(C,H):this.stateTarget.removeAttribute(C))}_delegateProperty(C,H){this.stateTarget&&(this.stateTarget[C]=H)}},n1=O(I9);var D9=t=>class extends t{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(C){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=C)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(C){C.addEventListener("input",this._boundOnInput),C.addEventListener("change",this._boundOnChange)}_removeInputListeners(C){C.removeEventListener("input",this._boundOnInput),C.removeEventListener("change",this._boundOnChange)}_forwardInputValue(C){this.inputElement&&(this._inputElementValue=C??"")}_inputElementChanged(C,H){C?this._addInputListeners(C):H&&this._removeInputListeners(H)}_onInput(C){let H=C.composedPath()[0];this.__userInput=C.isTrusted,this.value=H.value,this.__userInput=!1}_onChange(C){}_toggleHasValue(C){this.toggleAttribute("has-value",C)}_valueChanged(C,H){this._toggleHasValue(this._hasValue),!(C===""&&H===void 0)&&(this.__userInput||this._forwardInputValue(C))}},D1=O(D9);var G0=t=>class extends n1(P1(D1(t))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(C){let H=C.target;this._toggleChecked(H.checked)}_toggleChecked(C){this.checked=C}};var M3=new Map;function n3(t){return M3.has(t)||M3.set(t,new WeakMap),M3.get(t)}function j0(t,e){t&&t.removeAttribute(e)}function q0(t,e){if(!t||!e)return;let C=n3(e);if(C.has(t))return;let H=R2(t.getAttribute(e));C.set(t,new Set(H))}function Q0(t,e){if(!t||!e)return;let C=n3(e),H=C.get(t);!H||H.size===0?t.removeAttribute(e):E5(t,e,r2(H)),C.delete(t)}function s1(t,e,C={newId:null,oldId:null,fromUser:!1}){if(!t||!e)return;let{newId:H,oldId:V,fromUser:r}=C,L=n3(e),i=L.get(t);if(!r&&i){V&&i.delete(V),H&&i.add(H);return}r&&(i?H||L.delete(t):q0(t,e),j0(t,e)),A0(t,e,V);let o=H||r2(i);o&&E5(t,e,o)}function K0(t,e){q0(t,e),j0(t,e)}var q2=class{constructor(e){this.host=e,this.__required=!1}setTarget(e){this.__target=e,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(e){this.__setAriaRequiredAttribute(e),this.__required=e}setAriaLabel(e){this.__setAriaLabelToAttribute(e),this.__label=e}setLabelId(e,C=!1){let H=C?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(e,H,C),C?this.__labelIdFromUser=e:this.__labelId=e}setErrorId(e){this.__setErrorIdToAriaAttribute(e,this.__errorId),this.__errorId=e}setHelperId(e){this.__setHelperIdToAriaAttribute(e,this.__helperId),this.__helperId=e}__setAriaLabelToAttribute(e){this.__target&&(e?(K0(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",e)):this.__label&&(Q0(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(e,C,H){s1(this.__target,"aria-labelledby",{newId:e,oldId:C,fromUser:H})}__setErrorIdToAriaAttribute(e,C){s1(this.__target,"aria-describedby",{newId:e,oldId:C,fromUser:!1})}__setHelperIdToAriaAttribute(e,C){s1(this.__target,"aria-describedby",{newId:e,oldId:C,fromUser:!1})}__setAriaRequiredAttribute(e){this.__target&&(["input","textarea"].includes(this.__target.localName)||(e?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var q=document.createElement("div");q.style.position="fixed";q.style.clip="rect(0px, 0px, 0px, 0px)";q.setAttribute("aria-live","polite");document.body.appendChild(q);var Q2;function X0(t,e={}){let C=e.mode||"polite",H=e.timeout??150;C==="alert"?(q.removeAttribute("aria-live"),q.removeAttribute("role"),Q2=h.debounce(Q2,G,()=>{q.setAttribute("role","alert")})):(Q2&&Q2.cancel(),q.removeAttribute("role"),q.setAttribute("aria-live",C)),q.textContent="",setTimeout(()=>{q.textContent=t},H)}var W=class extends R{constructor(e,C,H,V={}){super(e,C,H,{...V,useUniqueId:!0})}initCustomNode(e){this.__updateNodeId(e),this.__notifyChange(e)}teardownNode(e){let C=this.getSlotChild();C&&C!==this.defaultNode?this.__notifyChange(C):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let e=super.attachDefaultNode();return e&&this.__updateNodeId(e),e}restoreDefaultNode(){}updateDefaultNode(e){this.__notifyChange(e)}observeNode(e){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(C=>{C.forEach(H=>{let V=H.target,r=V===this.node;H.type==="attributes"?r&&this.__updateNodeId(V):(r||V.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(e,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(e){return e?e.nodeType===Node.ELEMENT_NODE&&(customElements.get(e.localName)||e.children.length>0)||e.textContent&&e.textContent.trim()!=="":!1}__notifyChange(e){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(e),node:e}}))}__updateNodeId(e){let C=!this.nodes||e===this.nodes[0];e.nodeType===Node.ELEMENT_NODE&&(!this.multiple||C)&&!e.id&&(e.id=this.defaultId)}};var K2=class extends W{constructor(e){super(e,"error-message","div")}setErrorMessage(e){this.errorMessage=e,this.updateDefaultNode(this.node)}setInvalid(e){this.invalid=e,this.updateDefaultNode(this.node)}initAddedNode(e){e!==this.defaultNode&&this.initCustomNode(e)}initNode(e){this.updateDefaultNode(e)}initCustomNode(e){e.textContent&&!this.errorMessage&&(this.errorMessage=e.textContent.trim()),super.initCustomNode(e)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(e){let{errorMessage:C,invalid:H}=this,V=!!(H&&C&&C.trim()!=="");e&&(e.textContent=V?C:"",e.hidden=!V,V&&X0(C,{mode:"assertive"})),super.updateDefaultNode(e)}};var X2=class extends W{constructor(e){super(e,"helper",null)}setHelperText(e){this.helperText=e,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:e}=this;if(e&&e.trim()!==""){this.tagName="div";let C=this.attachDefaultNode();this.observeNode(C)}}updateDefaultNode(e){e&&(e.textContent=this.helperText),super.updateDefaultNode(e)}initCustomNode(e){super.initCustomNode(e),this.observeNode(e)}};var $1=class extends W{constructor(e){super(e,"label","label")}setLabel(e){this.label=e,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:e}=this;if(e&&e.trim()!==""){let C=this.attachDefaultNode();this.observeNode(C)}}updateDefaultNode(e){e&&(e.textContent=this.label),super.updateDefaultNode(e)}initCustomNode(e){super.initCustomNode(e),this.observeNode(e)}};var Y0=t=>class extends t{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new $1(this),this._labelController.addEventListener("slot-content-changed",C=>{this.toggleAttribute("has-label",C.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(C){this._labelController.setLabel(C)}};var $9=t=>class extends t{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let e=this.checkValidity();return this._setInvalid(!e),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:e}})),e}checkValidity(){return!this.required||!!this.value}_setInvalid(e){this._shouldSetInvalid(e)&&(this.invalid=e)}_shouldSetInvalid(e){return!0}_requestValidation(){this.manualValidation||this.validate()}},Y2=O($9);var N1=t=>class extends Y2(Y0(t)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new q2(this),this._helperController=new X2(this),this._errorController=new K2(this),this._errorController.addEventListener("slot-content-changed",C=>{this.toggleAttribute("has-error-message",C.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",C=>{let{hasContent:H,node:V}=C.detail;this.__labelChanged(H,V)}),this._helperController.addEventListener("slot-content-changed",C=>{let{hasContent:H,node:V}=C.detail;this.toggleAttribute("has-helper",H),this.__helperChanged(H,V)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(C,H){C?this._fieldAriaController.setHelperId(H.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(C){this._fieldAriaController.setAriaLabel(C)}_accessibleNameRefChanged(C){this._fieldAriaController.setLabelId(C,!0)}__labelChanged(C,H){C?this._fieldAriaController.setLabelId(H.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(C){this._errorController.setErrorMessage(C)}_helperTextChanged(C){this._helperController.setHelperText(C)}_ariaTargetChanged(C){C&&this._fieldAriaController.setTarget(C)}_requiredChanged(C){this._fieldAriaController.setRequired(C)}_invalidChanged(C){this._errorController.setInvalid(C),setTimeout(()=>{if(C){let H=this._errorNode;this._fieldAriaController.setErrorId(H?.id)}else this._fieldAriaController.setErrorId(null)})}};var z1=class extends R{constructor(e,C,H={}){let{uniqueIdPrefix:V}=H;super(e,"input","input",{initializer:(r,L)=>{L.value&&(r.value=L.value),L.type&&r.setAttribute("type",L.type),r.id=this.defaultId,typeof C=="function"&&C(r)},useUniqueId:!0,uniqueIdPrefix:V})}};var W1=class{constructor(e,C){this.input=e,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),C.addEventListener("slot-content-changed",H=>{this.__initLabel(H.detail.node)}),this.__initLabel(C.node)}__initLabel(e){e&&(e.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&e.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let e=C=>{C.stopImmediatePropagation(),this.input.removeEventListener("click",e)};this.input.addEventListener("click",e)}};var J0=t=>class extends j2(N1(G0(M1(R1(t))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new z1(this,C=>{this._setInputElement(C),this._setFocusElement(C),this.stateTarget=C,this.ariaTarget=C})),this.addController(new W1(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(C){let[H]=C.composedPath(),V=H===this.inputElement||H.part.contains("required-indicator")||this._labelNode.contains(H)&&!H.closest("a");return this.readonly||!V?!1:super._shouldSetActive(C)}_addInputListeners(C){super._addInputListeners(C),C.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(C){super._removeInputListeners(C),C.removeEventListener("click",this._boundOnInputClick)}_onInputClick(C){this.readonly&&C.preventDefault()}__readonlyChanged(C,H){H&&(C?H.setAttribute("aria-readonly","true"):H.removeAttribute("aria-readonly"))}_toggleChecked(C){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(C)}checkValidity(){return!this.required||!!this.checked}_setFocused(C){super._setFocused(C),!C&&document.hasFocus()&&this._requestValidation()}_checkedChanged(C,H){(C||H)&&this._requestValidation()}_requiredChanged(C){super._requiredChanged(C),C===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var s3=class extends J0(T(g(f(S(c))))){static get is(){return"vaadin-checkbox"}static get styles(){return U0}render(){return n`
      <div class="vaadin-checkbox-container">
        <div part="checkbox" aria-hidden="true"></div>
        <slot name="input"></slot>
        <div part="label">
          <slot name="label"></slot>
          <div part="required-indicator" @click="${this._onRequiredIndicatorClick}"></div>
        </div>
        <div part="helper-text">
          <slot name="helper"></slot>
        </div>
        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
      </div>
      <slot name="tooltip"></slot>
    `}ready(){super.ready(),this._tooltipController=new I(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};x(s3);var J2=t=>t.test(navigator.userAgent),d3=t=>t.test(navigator.platform),N9=t=>t.test(navigator.vendor),l3=J2(/Android/u),o2=J2(/Chrome/u)&&N9(/Google Inc/u),C7=J2(/Firefox/u),z9=d3(/^iPad/u)||d3(/^Mac/u)&&navigator.maxTouchPoints>1,W9=d3(/^iPhone/u),a2=W9||z9,U1=J2(/^((?!chrome|android).)*safari/iu),G1=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var C5=class{saveFocus(e){this.focusNode=e||i2()}restoreFocus(e){let C=this.focusNode;if(!C)return;let H={preventScroll:e?e.preventScroll:!1,focusVisible:e?e.focusVisible:!1};i2()===document.body?setTimeout(()=>C.focus(H)):C.focus(H),this.focusNode=null}};var A3=[];var e5=class{constructor(e){this.host=e,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return z0(this.__trapNode)}get __focusedElementIndex(){let e=this.__focusableElements;return e.indexOf(e.filter(E1).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(e){if(this.__trapNode=e,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");A3.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:X()})}releaseFocus(){this.__trapNode=null,A3.pop()}__onKeyDown(e){if(this.__trapNode&&this===Array.from(A3).pop()&&e.key==="Tab"){if(e.defaultPrevented)return;e.preventDefault();let C=e.shiftKey;this.__focusNextElement(C)}}__focusNextElement(e=!1){let C=this.__focusableElements,H=e?-1:1,V=this.__focusedElementIndex,r=(C.length+V+H)%C.length,L=C[r];L.focus({focusVisible:!0}),L.localName==="input"&&L.select()}};var e7=t=>class extends t{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new e5(this),this.__focusRestorationController=new C5}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let C=X(),H=!C;this.__focusRestorationController.restoreFocus({preventScroll:H,focusVisible:C})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!t1(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let C=i2();return C===document.body||this._deepContains(C)}_deepContains(C){if(this._contentRoot.contains(C))return!0;let H=C,V=C.ownerDocument;for(;H&&H!==V&&H!==this._contentRoot;)H=H.parentNode||H.host;return H===this._contentRoot}};var H5=new Set,V5=()=>[...H5].filter(t=>!t.hasAttribute("closing")),U9=t=>{let e=V5(),C=e.indexOf(t);return C===-1?[]:e.slice(C+1)},G9=(t,e)=>t._deepContains(e),H7=(t,e=C=>!0)=>{let C=V5().filter(e);return t===C.pop()},V7=t=>class extends t{get _last(){return H7(this)}get _isAttached(){return H5.has(this)}bringToFront(){if(H7(this))return;let C=U9(this),H=C.filter(V=>V._hasOverlayPositionMixin&&G9(this,V));H.length!==C.length&&[this,...H].forEach(V=>{V.matches(":popover-open")&&(V.hidePopover(),V.showPopover()),V._removeAttachedInstance(),V._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),V5().forEach(C=>{C!==this&&C.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let C=V5(),H;for(;(H=C.pop())&&!(H!==this&&(H.toggleAttribute("suppressed",!1),!H.modeless)););}_appendAttachedInstance(){H5.add(this)}_removeAttachedInstance(){this._isAttached&&H5.delete(this)}};function t7(t,e){let C=null,H,V=document.documentElement;function r(){H&&clearTimeout(H),C?.disconnect(),C=null}function L(i=!1,o=1){r();let{left:a,top:M,width:s,height:d}=t.getBoundingClientRect();if(i||e(),!s||!d)return;let u=Math.floor(M),b=Math.floor(V.clientWidth-(a+s)),v=Math.floor(V.clientHeight-(M+d)),Q=Math.floor(a),w={rootMargin:`${-u}px ${-b}px ${-v}px ${-Q}px`,threshold:Math.max(0,Math.min(1,o))||1},z=!0;function U3(b1){let c5=b1[0].intersectionRatio;if(c5!==o){if(!z)return L();c5?L(!1,c5):H=setTimeout(()=>{L(!1,1e-7)},1e3)}z=!1}C=new IntersectionObserver(U3,w),C.observe(t)}return L(!0),r}function E(t,e,C){let H=[t];t.owner&&H.push(t.owner),typeof C=="string"?H.forEach(V=>{V.setAttribute(e,C)}):C?H.forEach(V=>{V.setAttribute(e,"")}):H.forEach(V=>{V.removeAttribute(e)})}var t5=t=>class extends e7(V7(t)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),a2&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(C){let H=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:C}});this.dispatchEvent(H),document.body.dispatchEvent(H),H.defaultPrevented||(this.opened=!1)}setBounds(C,H=!0){let V=this.$.overlay,r={...C};H&&V.style.position!=="absolute"&&(V.style.position="absolute"),Object.keys(r).forEach(L=>{r[L]!==null&&!isNaN(r[L])&&(r[L]=`${r[L]}px`)}),Object.assign(V.style,r)}_detectIosNavbar(){if(!this.opened)return;let C=window.innerHeight,V=window.innerWidth>C,r=document.documentElement.clientHeight;V&&r>C?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${r-C}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(C,H,V,r){let L=this._oldOwner!==H||this._oldModel!==V;this._oldModel=V,this._oldOwner=H;let i=this._oldRenderer!==C,o=this._oldRenderer!==void 0;this._oldRenderer=C;let a=this._oldOpened!==r;this._oldOpened=r,i&&o&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),r&&C&&(i||a||L)&&this.requestContentUpdate()}_modelessChanged(C){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),C?this._exitModalState():this.opened&&this._enterModalState(),E(this,"modeless",C)}_withBackdropChanged(C){E(this,"with-backdrop",C)}_openedChanged(C,H){if(C){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let V=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(V),document.body.dispatchEvent(V)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else H&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(C){C&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let C=getComputedStyle(this),H=C.getPropertyValue("animation-name");return!(C.getPropertyValue("display")==="none")&&H&&H!=="none"}_enqueueAnimation(C,H){let V=`__${C}Handler`,r=L=>{L&&L.target!==this||(H(),this.removeEventListener("animationend",r),delete this[V])};this[V]=r,this.addEventListener("animationend",r)}_flushAnimation(C){let H=`__${C}Handler`;typeof this[H]=="function"&&this[H]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),E(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){E(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),E(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),E(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(C){this._mouseDownInside=C.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(C){this._mouseUpInside=C.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(C){return this._last}_outsideClickListener(C){if(C.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(C))return;let H=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:C}});this.dispatchEvent(H),this.opened&&!H.defaultPrevented&&(this.close(C),!this.opened&&!this.modeless&&C.preventDefault())}_keydownListener(C){if(!(!this._last||C.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!C.composedPath().includes(this._focusTrapRoot))&&C.key==="Escape"){let H=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:C}});this.dispatchEvent(H),this.opened&&!H.defaultPrevented&&this.close(C)}}};var M2=p`
  :host {
    z-index: 200;
    position: fixed;

    /* Despite of what the names say, <vaadin-overlay> is just a container
          for position/sizing/alignment. The actual overlay is the overlay part. */

    /* Default position constraints. Themes can
          override this to adjust the gap between the overlay and the viewport. */
    inset: max(env(safe-area-inset-top, 0px), var(--vaadin-overlay-viewport-inset, 8px))
      max(env(safe-area-inset-right, 0px), var(--vaadin-overlay-viewport-inset, 8px))
      max(env(safe-area-inset-bottom, 0px), var(--vaadin-overlay-viewport-bottom))
      max(env(safe-area-inset-left, 0px), var(--vaadin-overlay-viewport-inset, 8px));

    /* Override native [popover] user agent styles */
    width: auto;
    height: auto;
    border: none;
    padding: 0;
    background-color: transparent;
    overflow: visible;

    /* Use flexbox alignment for the overlay part. */
    display: flex;
    flex-direction: column; /* makes dropdowns sizing easier */
    /* Align to center by default. */
    align-items: center;
    justify-content: center;

    /* Allow centering when max-width/max-height applies. */
    margin: auto;

    /* The host is not clickable, only the overlay part is. */
    pointer-events: none;

    /* Remove tap highlight on touch devices. */
    -webkit-tap-highlight-color: transparent;

    /* CSS API for host */
    --vaadin-overlay-viewport-bottom: 8px;
  }

  :host([hidden]),
  :host(:not([opened]):not([closing])),
  :host(:not([opened]):not([closing])) [part='overlay'] {
    display: none !important;
  }

  :host([suppressed]) [part='overlay'],
  :host([suppressed]) ::slotted(*) {
    pointer-events: none !important;
  }

  [part='overlay'] {
    color: var(--vaadin-overlay-text-color, var(--vaadin-text-color));
    background: var(--vaadin-overlay-background, var(--vaadin-background-color));
    border: var(--vaadin-overlay-border-width, 1px) solid
      var(--vaadin-overlay-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--vaadin-overlay-border-radius, var(--vaadin-radius-m));
    box-shadow: var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3));
    box-sizing: border-box;
    max-width: 100%;
    overflow: auto;
    overscroll-behavior: contain;
    pointer-events: auto;
    -webkit-tap-highlight-color: initial;

    /* CSS reset for font styles */
    font: initial;
    letter-spacing: initial;
    text-align: initial;
    text-decoration: initial;
    text-indent: initial;
    text-transform: initial;
    user-select: text;
    white-space: initial;
    word-spacing: initial;

    /* Inherit font-family */
    font-family: inherit;
  }

  [part='backdrop'] {
    background: var(--vaadin-overlay-backdrop-background, rgba(0, 0, 0, 0.2));
    content: '';
    inset: 0;
    pointer-events: auto;
    position: fixed;
    z-index: -1;
  }

  [part='overlay']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  @media (forced-colors: active) {
    [part='overlay'] {
      border: 3px solid !important;
    }
  }
`;var r7=p`
  /* Optical centering */
  :host::before,
  :host::after {
    content: '';
    flex-basis: 0;
    flex-grow: 1;
  }

  :host::after {
    flex-grow: 1.1;
  }

  :host {
    cursor: default;
    --_overflow-indicator-height: var(--vaadin-dialog-overflow-indicator-height, 1px);
    --_overflow-indicator-color: var(--vaadin-dialog-overflow-indicator-color, var(--vaadin-border-color-secondary));
  }

  [part='overlay']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part='overlay'] {
    color: var(--vaadin-dialog-text-color, var(--vaadin-overlay-text-color, var(--vaadin-text-color)));
    background: var(--vaadin-dialog-background, var(--vaadin-overlay-background, var(--vaadin-background-color)));
    background-origin: border-box;
    border: var(--vaadin-dialog-border-width, var(--vaadin-overlay-border-width, 1px)) solid
      var(--vaadin-dialog-border-color, var(--vaadin-overlay-border-color, var(--vaadin-border-color-secondary)));
    box-shadow: var(--vaadin-dialog-shadow, var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3)));
    border-radius: var(--vaadin-dialog-border-radius, var(--vaadin-radius-l));
    width: max-content;
    min-width: min(var(--vaadin-dialog-min-width, 4em), 100%);
    max-width: min(var(--vaadin-dialog-max-width, 100%), 100%);
    max-height: 100%;
  }

  [part='header'],
  [part='header-content'],
  [part='footer'] {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    flex: none;
    pointer-events: none;
    z-index: 1;
    gap: var(--vaadin-dialog-toolbar-gap, var(--vaadin-gap-s));
  }

  ::slotted(*) {
    pointer-events: auto;
  }

  [part='header'],
  [part='content'],
  [part='footer'] {
    padding: var(--vaadin-dialog-padding, var(--vaadin-padding-l));
  }

  :host([theme~='no-padding']) [part='content'] {
    padding: 0 !important;
  }

  :host(:is([has-header], [has-title])) [part='content'] {
    padding-top: 0;
  }

  :host([has-footer]) [part='content'] {
    padding-bottom: 0;
  }

  [part='header'] {
    flex-wrap: nowrap;
  }

  ::slotted([slot='header-content']),
  ::slotted([slot='title']),
  ::slotted([slot='footer']) {
    display: contents;
  }

  ::slotted([slot='title']) {
    font: inherit !important;
    color: inherit !important;
    overflow-wrap: anywhere;
  }

  [part='title'] {
    color: var(--vaadin-dialog-title-color, var(--vaadin-text-color));
    font-weight: var(--vaadin-dialog-title-font-weight, 600);
    font-size: var(--vaadin-dialog-title-font-size, 1em);
    line-height: var(--vaadin-dialog-title-line-height, inherit);
  }

  [part='header-content'] {
    flex: 1;
  }

  :host([has-title]) [part='header-content'],
  [part='footer'] {
    justify-content: flex-end;
  }

  :host(:not([has-title]):not([has-header])) [part='header'],
  :host(:not([has-header])) [part='header-content'],
  :host(:not([has-title])) [part='title'],
  :host(:not([has-footer])) [part='footer'] {
    display: none !important;
  }

  [part='header'],
  [part='footer'] {
    position: relative;

    &::after {
      content: '';
      opacity: 0;
      position: absolute;
      pointer-events: none;
      height: var(--_overflow-indicator-height);
      top: 100%;
      inset-inline: 0;
      background: linear-gradient(
        var(--_overflow-indicator-dir, to bottom),
        var(--_overflow-indicator-color),
        var(--_overflow-indicator-color) 1px,
        transparent
      );
    }
  }

  [part='footer']::after {
    top: auto;
    bottom: 100%;
    --_overflow-indicator-dir: to top;
  }

  :host([overflow~='top']) [part='header']::after,
  :host([overflow~='bottom']) [part='footer']::after {
    opacity: 1;
  }
`,EV=p`
  [part='overlay'] {
    position: relative;
    overflow: visible;
    display: flex;
  }

  :host([has-bounds-set]) [part='overlay'] {
    min-width: 0;
  }

  :host([has-bounds-set]:not([keep-in-viewport])) [part='overlay'] {
    max-width: none;
    max-height: none;
  }

  /* Content part scrolls by default */
  [part='content'] {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    clip-path: border-box;
  }

  [part='header'],
  :host(:not([has-title], [has-header])) [part='content'] {
    border-top-left-radius: inherit;
    border-top-right-radius: inherit;
  }

  [part='footer'],
  :host(:not([has-footer])) [part='content'] {
    border-bottom-left-radius: inherit;
    border-bottom-right-radius: inherit;
  }

  .resizer-container {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    max-width: 100%;
    border-radius: calc(
      var(--vaadin-dialog-border-radius, var(--vaadin-radius-l)) - var(
          --vaadin-dialog-border-width,
          var(--vaadin-overlay-border-width, 1px)
        )
    );
  }

  :host(:not([resizable])) .resizer {
    display: none;
  }

  .resizer {
    position: absolute;
    height: 16px;
    width: 16px;
  }

  .resizer.edge {
    height: 8px;
    width: 8px;
    inset: -4px;
  }

  .resizer.edge.n {
    width: auto;
    bottom: auto;
    cursor: ns-resize;
  }

  .resizer.ne {
    top: -4px;
    right: -4px;
    cursor: nesw-resize;
  }

  .resizer.edge.e {
    height: auto;
    left: auto;
    cursor: ew-resize;
  }

  .resizer.se {
    bottom: -4px;
    right: -4px;
    cursor: nwse-resize;
  }

  .resizer.edge.s {
    width: auto;
    top: auto;
    cursor: ns-resize;
  }

  .resizer.sw {
    bottom: -4px;
    left: -4px;
    cursor: nesw-resize;
  }

  .resizer.edge.w {
    height: auto;
    right: auto;
    cursor: ew-resize;
  }

  .resizer.nw {
    top: -4px;
    left: -4px;
    cursor: nwse-resize;
  }
`;var j9=p`
  :host {
    --vaadin-dialog-min-width: var(--vaadin-confirm-dialog-min-width, 15em);
    --vaadin-dialog-max-width: var(--vaadin-confirm-dialog-max-width, 25em);
  }

  ::slotted([slot='header']) {
    display: contents;
    font: inherit !important;
    color: inherit !important;
  }

  [part='header'] {
    color: var(--vaadin-dialog-title-color, var(--vaadin-text-color));
    font-weight: var(--vaadin-dialog-title-font-weight, 600);
    font-size: var(--vaadin-dialog-title-font-size, 1em);
    line-height: var(--vaadin-dialog-title-line-height, inherit);
  }

  [part='overlay'] {
    display: flex;
    flex-direction: column;
  }

  [part='content'] {
    flex: 1;
  }
`,L7=[M2,r7,j9];var p3=class extends t5(k(g(f(S(c))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return L7}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return n`
      <div part="backdrop" id="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <header part="header"><slot name="header"></slot></header>
        <div part="content" id="content">
          <div part="message"><slot></slot></div>
        </div>
        <footer part="footer" role="toolbar">
          <div part="cancel-button" ?hidden="${!this.cancelButtonVisible}">
            <slot name="cancel-button"></slot>
          </div>
          <div part="reject-button" ?hidden="${!this.rejectButtonVisible}">
            <slot name="reject-button"></slot>
          </div>
          <div part="confirm-button">
            <slot name="confirm-button"></slot>
          </div>
        </footer>
      </div>
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};x(p3);var r1=t=>t??l;var i7=t=>class extends t{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(C,H){requestAnimationFrame(()=>this.$.overlay.setBounds({width:C,height:H},!1))}};var o7=t=>class extends i7(t){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new R(this,"header","h3",{initializer:C=>{this._headerNode=C}}),this.addController(this._headerController),this._messageController=new R(this,"","div",{multiple:!0,observe:!1,initializer:C=>{this._messageNodes=[...this._messageNodes,C]}}),this.addController(this._messageController),this._cancelController=new R(this,"cancel-button","vaadin-button",{initializer:C=>{this.__setupSlottedButton("cancel",C)}}),this.addController(this._cancelController),this._rejectController=new R(this,"reject-button","vaadin-button",{initializer:C=>{this.__setupSlottedButton("reject",C)}}),this.addController(this._rejectController),this._confirmController=new R(this,"confirm-button","vaadin-button",{initializer:C=>{this.__setupSlottedButton("confirm",C)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(C){super.updated(C),C.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(C,H){if(C){if(H)this.removeAttribute("aria-description"),s1(this,"aria-describedby",{newId:H,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let V=C.map(r=>r.textContent.trim()).join(" ");this.setAttribute("aria-description",V)}this.__oldAccessibleDescriptionRef=H}}__setupSlottedButton(C,H){let V=`_${C}Button`,r=`__${C}`;this[V]&&this[V]!==H&&this[V].remove(),H.addEventListener("click",this[r]),this[V]=H}__updateCancelButton(C,H,V,r){C&&(C===this._cancelController.defaultNode&&(C.textContent=H,C.setAttribute("theme",V)),C.toggleAttribute("hidden",!r))}__updateConfirmButton(C,H,V){C&&C===this._confirmController.defaultNode&&(C.textContent=H,C.setAttribute("theme",V))}__updateHeaderNode(C,H){C&&C===this._headerController.defaultNode&&(C.textContent=H)}__updateMessageNodes(C,H){if(C?.length>0){let V=C.find(r=>r===this._messageController.defaultNode);V&&(V.textContent=H)}}__updateRejectButton(C,H,V,r){C&&(C===this._rejectController.defaultNode&&(C.textContent=H,C.setAttribute("theme",V)),C.toggleAttribute("hidden",!r))}_onOverlayEscapePress(C){this.noCloseOnEsc?C.preventDefault():this.__cancel()}_onOverlayOutsideClick(C){C.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var m3=class extends o7(T(N2(f(c)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return p`
      :host([opened]),
      :host([opening]),
      :host([closing]) {
        display: block !important;
        position: fixed;
        outline: none;
      }

      :host,
      :host([hidden]) {
        display: none !important;
      }

      :host(:focus-visible) ::part(overlay) {
        outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
      }
    `}render(){return n`
      <vaadin-confirm-dialog-overlay
        id="overlay"
        .owner="${this}"
        .opened="${this.opened}"
        theme="${r1(this._theme)}"
        .cancelButtonVisible="${this.cancelButtonVisible}"
        .rejectButtonVisible="${this.rejectButtonVisible}"
        with-backdrop
        restore-focus-on-close
        focus-trap
        exportparts="backdrop, overlay, header, content, message, footer, cancel-button, confirm-button, reject-button"
        @opened-changed="${this._onOpenedChanged}"
        @vaadin-overlay-open="${this.__onDialogOpened}"
        @vaadin-overlay-closed="${this.__onDialogClosed}"
        @vaadin-overlay-outside-click="${this._onOverlayOutsideClick}"
        @vaadin-overlay-escape-press="${this._onOverlayEscapePress}"
      >
        <slot name="header" slot="header"></slot>
        <slot></slot>
        <slot name="cancel-button" slot="cancel-button"></slot>
        <slot name="reject-button" slot="reject-button"></slot>
        <slot name="confirm-button" slot="confirm-button"></slot>
      </vaadin-confirm-dialog-overlay>
    `}_onOpenedChanged(e){this.opened=e.detail.value}};x(m3);var a7=(t="vaadin-details-summary")=>p`
  :host {
    align-items: center;
    background: var(--${m(t)}-background, transparent);
    background-origin: border-box;
    border: var(--${m(t)}-border-width, 0) solid
      var(--${m(t)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${m(t)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${m(t)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${m(t)}-font-size, inherit);
    font-weight: var(--${m(t)}-font-weight, 500);
    gap: var(--${m(t)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${m(t)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${m(t)}-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  :host([focus-ring]) {
    --_focus-ring: 1;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='toggle'] {
    color: var(--vaadin-text-color-secondary);
  }

  @media (prefers-reduced-motion: no-preference) {
    [part='toggle'] {
      transition-property: rotate;
      transition-duration: 150ms;
      animation: delay-initial-transition 1ms;
    }

    @keyframes delay-initial-transition {
      0% {
        rotate: 0deg;
      }
    }
  }

  [part='toggle']::before {
    background: currentColor;
    content: '';
    display: block;
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-chevron-down) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    width: var(--vaadin-icon-size, 1lh);
    rotate: -90deg;
  }

  :host([disabled]) {
    opacity: 0.5;
    cursor: var(--vaadin-disabled-cursor);
  }

  :host([dir='rtl']) [part='toggle']::before {
    scale: -1;
  }

  :host([opened]) [part='toggle'] {
    rotate: 90deg;
  }

  :host([dir='rtl'][opened]) [part='toggle'] {
    rotate: -90deg;
  }

  @media (forced-colors: active) {
    [part='toggle']::before {
      background: CanvasText;
    }

    :host([disabled]) {
      color: GrayText;
      opacity: 1;
    }

    :host([disabled]) [part='toggle']::before {
      background: GrayText;
    }
  }
`;var c3=class extends I1(k(g(f(S(c))))){static get is(){return"vaadin-details-summary"}static get styles(){return a7()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return n`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};x(c3);var r5=class extends W{static generateId(e){return super.generateId(e,"content")}constructor(e){super(e,"",null,{multiple:!0})}};var M7=t=>class extends t{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new r5(this),this._contentController.addEventListener("slot-content-changed",C=>{let H=C.target.nodes||[];this._contentElements=H.filter(V=>V.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:C})=>{if(this.disabled||C.localName==="a")return;let H=this.focusElement;H&&(C===H||H.contains(C))&&(this.opened=!this.opened)})}_openedOrContentChanged(C,H){H&&H.forEach(V=>{V.setAttribute("aria-hidden",C?"false":"true")})}};var L5=class extends W{constructor(e,C){super(e,"summary",C)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(e){this.summary=e,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:e}=this;e&&e.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(e){e&&(e.textContent=this.summary),super.updateDefaultNode(e)}};var n7=t=>class extends M7(M1(n1(t))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new L5(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",C=>{let{node:H}=C.target;this._setFocusElement(H),this.stateTarget=H,this._tooltipController.setTarget(H)}),this._tooltipController=new I(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(C,H){if(this.stateTarget){if(C==="_theme"){this._delegateAttribute("theme",H);return}super._delegateProperty(C,H)}}_setAriaDisabled(){}_summaryChanged(C){this._summaryController.setSummary(C)}__updateAriaControls(C,H){if(C&&H){let V=H[0];V?.id?C.setAttribute("aria-controls",V.id):C.removeAttribute("aria-controls")}}__updateAriaExpanded(C,H){C&&C.setAttribute("aria-expanded",H?"true":"false")}};var u3=class extends n7(T(g(f(S(c))))){static get is(){return"vaadin-details"}static get styles(){return p`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return n`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};x(u3);function $(t){return t.__cells||Array.from(t.querySelectorAll('[part~="cell"]:not([part~="details-cell"])'))}function B(t,e){[...t.children].forEach(e)}function L1(t,e){$(t).forEach(e),t.__detailsCell&&e(t.__detailsCell)}function s7(t,e,C){let H=1;t.forEach(V=>{H%10===0&&(H+=1),V._order=C+H*e,H+=1})}function s2(t,e,C){switch(typeof C){case"boolean":t.toggleAttribute(e,C);break;case"string":t.setAttribute(e,C);break;default:t.removeAttribute(e);break}}function _(t,e,C){t.classList.toggle(e,C||C===""),t.part.toggle(e,C||C===""),t.part.length===0&&t.removeAttribute("part")}function n2(t,e,C){t.forEach(H=>{_(H,e,C)})}function d1(t,e){let C=$(t);Object.entries(e).forEach(([H,V])=>{s2(t,H,V);let r=`${H}-row`;_(t,r,V),n2(C,`${r}-cell`,V)})}function v3(t,e){let C=$(t);Object.entries(e).forEach(([H,V])=>{let r=t.getAttribute(H);if(s2(t,H,V),r){let L=`${H}-${r}-row`;_(t,L,!1),n2(C,`${L}-cell`,!1)}if(V){let L=`${H}-${V}-row`;_(t,L,V),n2(C,`${L}-cell`,V)}})}function i1(t,e,C,H,V){s2(t,e,C),V&&_(t,V,!1),_(t,H||`${e}-cell`,C)}function d7(t){return $(t).find(e=>e._content.querySelector("vaadin-grid-tree-toggle"))}var j1=class t{constructor(e,C){this.__host=e,this.__callback=C,this.__currentSlots=[],this.__onMutation=this.__onMutation.bind(this),this.__observer=new MutationObserver(this.__onMutation),this.__observer.observe(e,{childList:!0}),this.__initialCallDebouncer=h.debounce(this.__initialCallDebouncer,y,()=>this.__onMutation())}disconnect(){this.__observer.disconnect(),this.__initialCallDebouncer.cancel(),this.__toggleSlotChangeListeners(!1)}flush(){this.__onMutation()}__toggleSlotChangeListeners(e){this.__currentSlots.forEach(C=>{e?C.addEventListener("slotchange",this.__onMutation):C.removeEventListener("slotchange",this.__onMutation)})}__onMutation(){let e=!this.__currentColumns;this.__currentColumns||=[];let C=t.getColumns(this.__host),H=C.filter(i=>!this.__currentColumns.includes(i)),V=this.__currentColumns.filter(i=>!C.includes(i)),r=this.__currentColumns.some((i,o)=>i!==C[o]);this.__currentColumns=C,this.__toggleSlotChangeListeners(!1),this.__currentSlots=[...this.__host.children].filter(i=>i instanceof HTMLSlotElement),this.__toggleSlotChangeListeners(!0),(e||H.length||V.length||r)&&this.__callback(H,V)}static __isColumnElement(e){return e.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(e.localName)}static getColumns(e){let C=[],H=e._isColumnElement||t.__isColumnElement;return[...e.children].forEach(V=>{H(V)?C.push(V):V instanceof HTMLSlotElement&&[...V.assignedElements({flatten:!0})].filter(r=>H(r)).forEach(r=>C.push(r))}),C}};var l7=t=>class extends t{static get properties(){return{resizable:{type:Boolean,sync:!0,value(){if(this.localName==="vaadin-grid-column-group")return;let C=this.parentNode;return C?.localName==="vaadin-grid-column-group"&&C.resizable||!1}},frozen:{type:Boolean,value:!1,sync:!0},frozenToEnd:{type:Boolean,value:!1,sync:!0},rowHeader:{type:Boolean,value:!1,sync:!0},hidden:{type:Boolean,value:!1,sync:!0},header:{type:String,sync:!0},textAlign:{type:String,sync:!0},headerPartName:{type:String,sync:!0},footerPartName:{type:String,sync:!0},_lastFrozen:{type:Boolean,value:!1,sync:!0},_bodyContentHidden:{type:Boolean,value:!1,sync:!0},_firstFrozenToEnd:{type:Boolean,value:!1,sync:!0},_order:{type:Number,sync:!0},_reorderStatus:{type:Boolean,sync:!0},_emptyCells:Array,_headerCell:{type:Object,sync:!0},_footerCell:{type:Object,sync:!0},_grid:Object,__initialized:{type:Boolean,value:!0},headerRenderer:{type:Function,sync:!0},_headerRenderer:{type:Function,computed:"_computeHeaderRenderer(headerRenderer, header, __initialized)"},footerRenderer:{type:Function,sync:!0},_footerRenderer:{type:Function,computed:"_computeFooterRenderer(footerRenderer, __initialized)"},__gridColumnElement:{type:Boolean,value:!0}}}static get observers(){return["_widthChanged(width, _headerCell, _footerCell, _cells)","_frozenChanged(frozen, _headerCell, _footerCell, _cells)","_frozenToEndChanged(frozenToEnd, _headerCell, _footerCell, _cells)","_flexGrowChanged(flexGrow, _headerCell, _footerCell, _cells)","_textAlignChanged(textAlign, _cells, _headerCell, _footerCell)","_lastFrozenChanged(_lastFrozen)","_firstFrozenToEndChanged(_firstFrozenToEnd)","_onRendererOrBindingChanged(_renderer, _cells, _bodyContentHidden, path)","_onHeaderRendererOrBindingChanged(_headerRenderer, _headerCell, path, header)","_onFooterRendererOrBindingChanged(_footerRenderer, _footerCell)","_resizableChanged(resizable, _headerCell)","_reorderStatusChanged(_reorderStatus, _headerCell, _footerCell, _cells)","_hiddenChanged(hidden, _headerCell, _footerCell, _cells)","_rowHeaderChanged(rowHeader, _cells)","__headerFooterPartNameChanged(_headerCell, _footerCell, headerPartName, footerPartName)"]}get _grid(){return this._gridValue||(this._gridValue=this._findHostGrid()),this._gridValue}get _allCells(){return[].concat(this._cells||[]).concat(this._emptyCells||[]).concat(this._headerCell).concat(this._footerCell).filter(C=>C)}connectedCallback(){super.connectedCallback(),requestAnimationFrame(()=>{this._grid&&this._allCells.forEach(C=>{C._content.parentNode||this._grid.appendChild(C._content)})})}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this._grid||this._allCells.forEach(C=>{C._content.parentNode&&C._content.parentNode.removeChild(C._content)})}),this._gridValue=void 0}_findHostGrid(){let C=this;for(;C&&!/^vaadin.*grid(-pro)?$/u.test(C.localName);)C=C.assignedSlot?C.assignedSlot.parentNode:C.parentNode;return C||void 0}_renderHeaderAndFooter(){this._renderHeaderCellContent(this._headerRenderer,this._headerCell),this._renderFooterCellContent(this._footerRenderer,this._footerCell)}_flexGrowChanged(C){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("flexGrow"),this._allCells.forEach(H=>{H.style.flexGrow=C})}_widthChanged(C){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("width"),this._allCells.forEach(H=>{H.style.width=C})}_frozenChanged(C){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozen",C),this._allCells.forEach(H=>{i1(H,"frozen",C)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_frozenToEndChanged(C){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozenToEnd",C),this._allCells.forEach(H=>{this._grid&&H.parentElement===this._grid.$.sizer||i1(H,"frozen-to-end",C)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_lastFrozenChanged(C){this._allCells.forEach(H=>{i1(H,"last-frozen",C)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._lastFrozen=C)}_firstFrozenToEndChanged(C){this._allCells.forEach(H=>{this._grid&&H.parentElement===this._grid.$.sizer||i1(H,"first-frozen-to-end",C)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._firstFrozenToEnd=C)}_rowHeaderChanged(C,H){H&&H.forEach(V=>{V.setAttribute("role",C?"rowheader":"gridcell")})}_generateHeader(C){return C.substr(C.lastIndexOf(".")+1).replace(/([A-Z])/gu,"-$1").toLowerCase().replace(/-/gu," ").replace(/^./u,H=>H.toUpperCase())}_reorderStatusChanged(C){let H=this.__previousReorderStatus,V=H?`reorder-${H}-cell`:"",r=`reorder-${C}-cell`;this._allCells.forEach(L=>{i1(L,"reorder-status",C,r,V)}),this.__previousReorderStatus=C}_resizableChanged(C,H){C===void 0||H===void 0||H&&[H].concat(this._emptyCells).forEach(V=>{if(V){let r=V.querySelector('[part~="resize-handle"]');if(r&&V.removeChild(r),C){let L=document.createElement("div");_(L,"resize-handle",!0),V.appendChild(L)}}})}_textAlignChanged(C){if(!(C===void 0||this._grid===void 0)){if(["start","end","center"].indexOf(C)===-1){console.warn('textAlign can only be set as "start", "end" or "center"');return}this._allCells.forEach(H=>{H._content.style.textAlign=C})}}_hiddenChanged(C){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("hidden",C),!!C!=!!this._previousHidden&&this._grid&&(C===!0&&this._allCells.forEach(H=>{H._content.parentNode&&H._content.parentNode.removeChild(H._content)}),this._grid._debouncerHiddenChanged=h.debounce(this._grid._debouncerHiddenChanged,G,()=>{this._grid&&this._grid._renderColumnTree&&this._grid._renderColumnTree(this._grid._columnTree)}),this._grid._debounceUpdateFrozenColumn&&this._grid._debounceUpdateFrozenColumn(),this._grid._resetKeyboardNavigation&&this._grid._resetKeyboardNavigation()),this._previousHidden=C}_runRenderer(C,H,V){let r=V?.item&&!H.parentElement.hidden;if(!(r||C===this._headerRenderer||C===this._footerRenderer))return;let i=[H._content,this];r&&i.push(V),C.apply(this,i)}__renderCellsContent(C,H){this.hidden||!this._grid||H.forEach(V=>{if(!V.parentElement)return;let r=this._grid.__getRowModel(V.parentElement);C&&(V._renderer!==C&&this._clearCellContent(V),V._renderer=C,this._runRenderer(C,V,r))})}_clearCellContent(C){C._content.innerHTML="",delete C._content._$litPart$}_renderHeaderCellContent(C,H){!H||!C||(this.__renderCellsContent(C,[H]),this._grid&&H.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(H.parentElement))}_onHeaderRendererOrBindingChanged(C,H,...V){this._renderHeaderCellContent(C,H)}__headerFooterPartNameChanged(C,H,V,r){[{cell:C,partName:V},{cell:H,partName:r}].forEach(({cell:L,partName:i})=>{if(L){let o=L.__customParts||[];L.part.remove(...o),L.__customParts=i?i.trim().split(" "):[],L.part.add(...L.__customParts)}})}_renderBodyCellsContent(C,H){!H||!C||this.__renderCellsContent(C,H)}_onRendererOrBindingChanged(C,H,...V){this._renderBodyCellsContent(C,H)}_renderFooterCellContent(C,H){!H||!C||(this.__renderCellsContent(C,[H]),this._grid&&H.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(H.parentElement))}_onFooterRendererOrBindingChanged(C,H){this._renderFooterCellContent(C,H)}__setTextContent(C,H){C.textContent!==H&&(C.textContent=H)}__textHeaderRenderer(){this.__setTextContent(this._headerCell._content,this.header)}_defaultHeaderRenderer(){this.path&&this.__setTextContent(this._headerCell._content,this._generateHeader(this.path))}_defaultRenderer(C,H,{item:V}){this.path&&this.__setTextContent(C,f1(this.path,V))}_defaultFooterRenderer(){}_computeHeaderRenderer(C,H){return C||(H!=null?this.__textHeaderRenderer:this._defaultHeaderRenderer)}_computeRenderer(C){return C||this._defaultRenderer}_computeFooterRenderer(C){return C||this._defaultFooterRenderer}},A7=t=>class extends l7(k(t)){static get properties(){return{width:{type:String,value:"100px",sync:!0},flexGrow:{type:Number,value:1,sync:!0},renderer:{type:Function,sync:!0},_renderer:{type:Function,computed:"_computeRenderer(renderer, __initialized)"},path:{type:String,sync:!0},autoWidth:{type:Boolean,value:!1},_focusButtonMode:{type:Boolean,value:!1},_cells:{type:Array,sync:!0}}}};var h3=class extends A7(f(c)){static get is(){return"vaadin-grid-column"}};x(h3);var p7=p`
  /* stylelint-disable no-duplicate-selectors */
  :host {
    display: flex;
    max-width: 100%;
    height: 400px;
    min-height: var(--_grid-min-height, 0);
    flex: 1 1 auto;
    align-self: stretch;
    position: relative;
    box-sizing: border-box;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
    background: var(--vaadin-grid-background, var(--vaadin-background-color));
    border: var(--vaadin-grid-border-width, 1px) solid var(--_border-color);
    cursor: default;
    --_border-color: var(--vaadin-grid-border-color, var(--vaadin-border-color-secondary));
    --_row-border-width: var(--vaadin-grid-row-border-width, 1px);
    --_column-border-width: var(--vaadin-grid-column-border-width, 0px);
    --_default-cell-padding: var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container);
    border-radius: var(--vaadin-grid-border-radius, var(--vaadin-radius-m));
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  :host([disabled]) {
    pointer-events: none;
    opacity: 0.7;
  }

  /* Variant: No outer border */
  :host([theme~='no-border']) {
    border-width: 0;
    border-radius: 0;
  }

  :host([all-rows-visible]) {
    height: auto;
    align-self: flex-start;
    min-height: auto;
    flex-grow: 0;
    flex-shrink: 0;
    width: 100%;
  }

  #scroller {
    contain: layout;
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    min-height: 0;
    align-self: stretch;
    overflow: hidden;
  }

  #items {
    flex-grow: 1;
    flex-shrink: 0;
    display: block;
    position: sticky;
    width: 100%;
    left: 0;
    min-height: 1px;
    z-index: 1;
  }

  #table {
    display: flex;
    flex-direction: column;
    width: 100%;
    overflow: auto;
    position: relative;
    border-radius: inherit;
    /* Workaround for a Chrome bug: new stacking context here prevents the scrollbar from getting hidden */
    z-index: 0;
  }

  [no-scrollbars]:is([safari], [firefox]) #table {
    overflow: hidden;
  }

  #header,
  #footer {
    display: block;
    position: sticky;
    left: 0;
    width: 100%;
    z-index: 2;
  }

  :host([dir='rtl']) #items,
  :host([dir='rtl']) #header,
  :host([dir='rtl']) #footer {
    left: auto;
  }

  #header {
    top: 0;
  }

  #footer {
    bottom: 0;
  }

  .header-cell {
    text-align: inherit;
  }

  .header-cell,
  .reorder-ghost {
    font-size: var(--vaadin-grid-header-font-size, 1em);
    font-weight: var(--vaadin-grid-header-font-weight, 500);
    color: var(--vaadin-grid-header-text-color, var(--vaadin-text-color));
  }

  .row {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    margin: 0;
    position: relative;
  }

  .row:not(:focus-within) {
    --_non-focused-row-none: none;
  }

  .body-row[loading] ::slotted(vaadin-grid-cell-content) {
    visibility: hidden;
  }

  #scroller[column-rendering='lazy'] .body-cell:not(.frozen-cell, .frozen-to-end-cell) {
    transform: translateX(var(--_grid-lazy-columns-start));
  }

  .body-row:empty {
    height: 100%;
  }

  .cell {
    padding: 0;
    box-sizing: border-box;
  }

  .cell:where(:not(.details-cell)) {
    flex-shrink: 0;
    flex-grow: 1;
    display: flex;
    width: 100%;
    position: relative;
    align-items: center;
    white-space: nowrap;
  }

  /*
    Block borders

    ::after - row and cell focus outline
    ::before - header bottom and footer top borders that only appear when scrolling
  */

  .row::after {
    top: 0;
    bottom: calc(var(--_row-border-width) * -1);
  }

  .body-row {
    scroll-margin-bottom: var(--_row-border-width);
  }

  .cell {
    border-block: var(--_row-border-width) var(--_border-color);
    border-top-style: solid;
  }

  .cell::after {
    top: calc(var(--_row-border-width) * -1);
    bottom: calc(var(--_row-border-width) * -1);
  }

  /* Block borders / Last header row and first footer row */

  .last-header-row::before,
  .first-footer-row::before {
    position: absolute;
    inset-inline: 0;
    border-block: var(--_row-border-width) var(--_border-color);
    transform: translateX(var(--_grid-horizontal-scroll-position));
  }

  /* Block borders / First header row */

  .first-header-row-cell {
    border-top-style: none;
  }

  .first-header-row-cell::after {
    top: 0;
  }

  /* Block borders / Last header row */

  :host([overflow~='top']) .last-header-row::before {
    content: '';
    bottom: calc(var(--_row-border-width) * -1);
    border-bottom-style: solid;
  }

  /* Block borders / First body row */

  #table:not([has-header]) .first-row-cell {
    border-top-style: none;
  }

  #table:not([has-header]) .first-row-cell::after {
    top: 0;
  }

  /* Block borders / Last body row */

  .last-row::after {
    bottom: 0;
  }

  .last-row .details-cell,
  .last-row-cell:not(.details-opened-row-cell) {
    border-bottom-style: solid;
  }

  /* Block borders / Last body row without footer */

  :host([all-rows-visible]),
  :host([overflow~='top']),
  :host([overflow~='bottom']) {
    #table:not([has-footer]) .last-row .details-cell,
    #table:not([has-footer]) .last-row-cell:not(.details-opened-row-cell) {
      border-bottom-style: none;

      &::after {
        bottom: 0;
      }
    }
  }

  /* Block borders / First footer row */

  .first-footer-row::after {
    top: calc(var(--_row-border-width) * -1);
  }

  .first-footer-row-cell {
    border-top-style: none;
  }

  :host([overflow~='bottom']),
  :host(:not([overflow~='top'], [all-rows-visible])) #scroller:not([empty-state]) {
    .first-footer-row::before {
      content: '';
      top: calc(var(--_row-border-width) * -1);
      border-top-style: solid;
    }
  }

  /* Block borders / Last footer row */

  .last-footer-row::after,
  .last-footer-row-cell::after {
    bottom: 0;
  }

  /* Inline borders */

  .cell {
    border-inline: var(--_column-border-width) var(--_border-color);
  }

  .header-cell:not(.first-column-cell),
  .footer-cell:not(.first-column-cell),
  .body-cell:not(.first-column-cell) {
    border-inline-start-style: solid;
  }

  .last-frozen-cell:not(.last-column-cell) {
    border-inline-end-style: solid;

    & + .cell {
      border-inline-start-style: none;
    }
  }

  /* Row and cell background */

  .row {
    background-color: var(--vaadin-grid-row-background-color, var(--vaadin-background-color));
  }

  .cell {
    --_cell-background-image: linear-gradient(
      var(--vaadin-grid-cell-background-color, transparent),
      var(--vaadin-grid-cell-background-color, transparent)
    );

    background-color: inherit;
    background-repeat: no-repeat;
    background-origin: padding-box;
    background-image: var(--_cell-background-image);
  }

  .body-cell {
    --_cell-highlight-background-image: linear-gradient(
      var(--vaadin-grid-row-highlight-background-color, transparent),
      var(--vaadin-grid-row-highlight-background-color, transparent)
    );

    background-image:
      var(--_row-hover-background-image, none), var(--_row-selected-background-image, none),
      var(--_cell-highlight-background-image, none), var(--_row-odd-background-image, none),
      var(--_cell-background-image, none);
  }

  .selected-row {
    --_row-selected-background-color: var(
      --vaadin-grid-row-selected-background-color,
      color-mix(in srgb, currentColor 8%, transparent)
    );
    --_row-selected-background-image: linear-gradient(
      var(--_row-selected-background-color),
      var(--_row-selected-background-color)
    );
  }

  @media (any-hover: hover) {
    .body-row:hover {
      --_row-hover-background-color: var(--vaadin-grid-row-hover-background-color, transparent);
      --_row-hover-background-image: linear-gradient(
        var(--_row-hover-background-color),
        var(--_row-hover-background-color)
      );
    }
  }

  :host([theme~='row-stripes']) .odd-row {
    --_row-odd-background-color: var(
      --vaadin-grid-row-odd-background-color,
      color-mix(in srgb, var(--vaadin-text-color) 4%, transparent)
    );
    --_row-odd-background-image: linear-gradient(var(--_row-odd-background-color), var(--_row-odd-background-color));
  }

  /* Variant: wrap cell contents */

  :host([theme~='wrap-cell-content']) .cell:not(.details-cell) {
    white-space: normal;
  }

  /* Raise highlighted rows above others */
  .row,
  .frozen-cell,
  .frozen-to-end-cell {
    &:focus,
    &:focus-within {
      z-index: 3;
    }
  }

  .details-cell {
    position: absolute;
    bottom: 0;
    width: 100%;
  }

  ::slotted(vaadin-grid-cell-content) {
    display: block;
    overflow: hidden;
    text-overflow: var(--vaadin-grid-cell-text-overflow, ellipsis);
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding));
    flex: 1;
    min-height: 1lh;
    min-width: 0;
  }

  .details-cell,
  .frozen-cell,
  .frozen-to-end-cell {
    z-index: 2;
  }

  /* Empty state */
  #scroller:not([empty-state]) #emptystatebody,
  #scroller[empty-state] #items {
    display: none;
  }

  #emptystatebody {
    display: flex;
    position: sticky;
    inset: 0;
    flex: 1;
    overflow: hidden;
  }

  #emptystaterow {
    display: flex;
    flex: 1;
  }

  #emptystatecell {
    display: block;
    flex: 1;
    overflow: auto;
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding));
    outline: none;
    border-block: var(--_row-border-width) var(--_border-color);
  }

  #table[has-header] #emptystatecell {
    border-top-style: solid;
  }

  #table[has-footer] #emptystatecell {
    border-bottom-style: solid;
  }

  #emptystatecell:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) * -1);
  }

  /* Reordering styles */
  :host([reordering]) ::slotted(vaadin-grid-cell-content),
  :host([reordering]) .resize-handle,
  #scroller[no-content-pointer-events] ::slotted(vaadin-grid-cell-content) {
    pointer-events: none;
  }

  .reorder-ghost {
    visibility: hidden;
    position: fixed;
    pointer-events: none;
    box-shadow:
      0 0 0 1px hsla(0deg, 0%, 0%, 0.2),
      0 8px 24px -2px hsla(0deg, 0%, 0%, 0.2);
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding)) !important;
    border-radius: 3px;

    /* Prevent overflowing the grid in Firefox */
    top: 0;
    inset-inline-start: 0;
  }

  :host([reordering]) {
    -webkit-user-select: none;
    user-select: none;
  }

  :host([reordering]) .cell {
    /* TODO expose a custom property to control this */
    --_reorder-curtain-filter: brightness(0.9) contrast(1.1);
  }

  :host([reordering]) .cell::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    -webkit-backdrop-filter: var(--_reorder-curtain-filter);
    backdrop-filter: var(--_reorder-curtain-filter);
    outline: 0;
  }

  :host([reordering]) .reorder-allowed-cell {
    /* TODO expose a custom property to control this */
    --_reorder-curtain-filter: brightness(0.94) contrast(1.07);
  }

  :host([reordering]) .reorder-dragging-cell {
    --_reorder-curtain-filter: none;
  }

  /* Resizing styles */
  .resize-handle {
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    height: 100%;
    cursor: col-resize;
    z-index: 1;
    opacity: 0;
    width: var(--vaadin-focus-ring-width);
    background: var(--vaadin-grid-column-resize-handle-color, var(--vaadin-focus-ring-color));
    transition: opacity 0.2s;
    translate: var(--_column-border-width);
  }

  .last-column-cell .resize-handle {
    translate: 0;
  }

  :host(:not([reordering])) #scroller:not([column-resizing]) .resize-handle:hover,
  .resize-handle:active {
    opacity: 1;
    transition-delay: 0.15s;
  }

  .resize-handle::before {
    position: absolute;
    content: '';
    height: 100%;
    width: 16px;
    translate: calc(-50% + var(--vaadin-focus-ring-width) / 2);
  }

  :host([dir='rtl']) .resize-handle::before {
    translate: calc(50% - var(--vaadin-focus-ring-width) / 2);
  }

  :is(.last-column-cell, .last-frozen-cell, .first-frozen-to-end-cell) .resize-handle::before {
    width: 8px;
    translate: 0;
  }

  :is(.last-column-cell, .last-frozen-cell) .resize-handle::before {
    inset-inline-end: 0;
  }

  .frozen-to-end-cell :is(.resize-handle, .resize-handle::before) {
    inset-inline: 0 auto;
  }

  .frozen-to-end-cell .resize-handle {
    translate: calc(var(--_column-border-width) * -1);
  }

  .first-frozen-to-end-cell {
    margin-inline-start: auto;
  }

  #scroller:is([column-resizing], [range-selecting]) {
    -webkit-user-select: none;
    user-select: none;
  }

  /* Focus outline element, also used for d'n'd indication */
  :is(.row, .cell)::after {
    position: absolute;
    z-index: 3;
    inset-inline: 0;
    pointer-events: none;
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) * -1);
  }

  .row::after {
    transform: translateX(var(--_grid-horizontal-scroll-position));
  }

  .cell:where(:not(.details-cell))::after {
    inset-inline: calc(var(--_column-border-width) * -1);
  }

  .first-column-cell::after {
    inset-inline-start: 0;
  }

  .last-column-cell::after {
    inset-inline-end: 0;
  }

  :host([navigating]) .row:focus,
  :host([navigating]) .cell:focus {
    outline: 0;
  }

  .row:focus-visible,
  .cell:focus-visible {
    outline: 0;
  }

  .row:focus-visible::after,
  .cell:focus-visible::after,
  :host([navigating]) .row:focus::after,
  :host([navigating]) .cell:focus::after {
    content: '';
  }

  /* Drag'n'drop styles */
  :host([dragover]) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-grid-border-width, 1px) * -1);
  }

  /* Styles applied to draggable cell content; see _filterDragAndDrop in vaadin-grid-drag-and-drop-mixin.js. */
  ::slotted(vaadin-grid-cell-content[draggable-source]) {
    -webkit-user-drag: element;
    -webkit-user-select: none;
    user-select: none;
  }

  .row[dragover] {
    z-index: 100 !important;
  }

  .row[dragover]::after {
    content: '';
  }

  .dragover-above-row::after {
    outline: 0;
    border-top: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  .dragover-above-row:not(.first-row)::after {
    top: calc(var(--vaadin-focus-ring-width) / -2);
  }

  .dragover-below-row::after {
    outline: 0;
    border-bottom: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  .dragover-below-row:not(.last-row)::after {
    bottom: calc(var(--vaadin-focus-ring-width) / -2);
  }

  .dragstart-row-cell {
    border-block: none !important;
    padding-block: var(--_row-border-width) !important;
  }

  .dragstart-row-cell.last-column-cell {
    border-radius: 0 3px 3px 0;
  }

  .dragstart-row-cell.first-column-cell {
    border-radius: 3px 0 0 3px;
  }

  /* Indicates the number of dragged rows */
  /* TODO export custom properties to control styles */
  #scroller .dragstart-row:not([dragstart=''])::before {
    position: absolute;
    left: var(--_grid-drag-start-x);
    top: var(--_grid-drag-start-y);
    z-index: 100;
    content: attr(dragstart);
    box-sizing: border-box;
    padding: 0.3em;
    color: white;
    background-color: red;
    border-radius: 1em;
    font-size: 0.75rem;
    line-height: 1;
    font-weight: 500;
    min-width: 1.6em;
    text-align: center;
  }

  /* Sizer styles */
  #sizer {
    display: flex;
    visibility: hidden;
  }

  #sizer .details-cell,
  #sizer ::slotted(vaadin-grid-cell-content) {
    display: none !important;
  }

  #sizer .cell {
    display: block;
    flex-shrink: 0;
    line-height: 0;
    height: 0 !important;
    min-height: 0 !important;
    max-height: 0 !important;
    padding: 0 !important;
    border: none !important;
  }

  #sizer .cell::before {
    content: '-';
  }
`;var m7=navigator.userAgent.match(/iP(?:hone|ad;(?: U;)? CPU) OS (\d+)/u),q9=m7&&m7[1]>=8,c7=3,u7={_ratio:.5,_scrollerPaddingTop:0,_scrollPosition:0,_physicalSize:0,_physicalAverage:0,_physicalAverageCount:0,_physicalTop:0,_virtualCount:0,_estScrollHeight:0,_scrollHeight:0,_viewportHeight:0,_viewportWidth:0,_physicalItems:null,_physicalSizes:null,_firstVisibleIndexVal:null,_lastVisibleIndexVal:null,_maxPages:2,_templateCost:0,get _physicalBottom(){return this._physicalTop+this._physicalSize},get _scrollBottom(){return this._scrollPosition+this._viewportHeight},get _virtualEnd(){return this._virtualStart+this._physicalCount-1},get _hiddenContentSize(){return this._physicalSize-this._viewportHeight},get _maxScrollTop(){return this._estScrollHeight-this._viewportHeight+this._scrollOffset},get _maxVirtualStart(){let t=this._virtualCount;return Math.max(0,t-this._physicalCount)},get _virtualStart(){return this._virtualStartVal||0},set _virtualStart(t){t=this._clamp(t,0,this._maxVirtualStart),this._virtualStartVal=t},get _physicalStart(){return this._physicalStartVal||0},set _physicalStart(t){t%=this._physicalCount,t<0&&(t=this._physicalCount+t),this._physicalStartVal=t},get _physicalEnd(){return(this._physicalStart+this._physicalCount-1)%this._physicalCount},get _physicalCount(){return this._physicalCountVal||0},set _physicalCount(t){this._physicalCountVal=t},get _optPhysicalSize(){return this._viewportHeight===0?1/0:this._viewportHeight*this._maxPages},get _isVisible(){return!!(this.offsetWidth||this.offsetHeight)},get firstVisibleIndex(){let t=this._firstVisibleIndexVal;if(t==null){let e=this._physicalTop+this._scrollOffset;t=this._iterateItems((C,H)=>{if(e+=this._getPhysicalSizeIncrement(C),e>this._scrollPosition)return H})||0,this._firstVisibleIndexVal=t}return t},get lastVisibleIndex(){let t=this._lastVisibleIndexVal;if(t==null){let e=this._physicalTop+this._scrollOffset;this._iterateItems((C,H)=>{e<this._scrollBottom&&(t=H),e+=this._getPhysicalSizeIncrement(C)}),this._lastVisibleIndexVal=t}return t},get _scrollOffset(){return this._scrollerPaddingTop+this.scrollOffset},_scrollHandler(){let t=Math.max(0,Math.min(this._maxScrollTop,this._scrollTop)),e=t-this._scrollPosition,C=e>=0;if(this._scrollPosition=t,this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,Math.abs(e)>this._physicalSize&&this._physicalSize>0){e-=this._scrollOffset;let H=Math.round(e/this._physicalAverage);this._virtualStart+=H,this._physicalStart+=H,this._physicalTop=Math.min(Math.floor(this._virtualStart)*this._physicalAverage,this._scrollPosition),this._update()}else if(this._physicalCount>0){let H=this._getReusables(C);C?(this._physicalTop=H.physicalTop,this._virtualStart+=H.indexes.length,this._physicalStart+=H.indexes.length):(this._virtualStart-=H.indexes.length,this._physicalStart-=H.indexes.length),this._update(H.indexes,C?null:H.indexes),this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,0),y)}},_getReusables(t){let e,C,H,V=[],r=this._hiddenContentSize*this._ratio,L=this._virtualStart,i=this._virtualEnd,o=this._physicalCount,a=this._physicalTop+this._scrollOffset,M=this._physicalBottom+this._scrollOffset,s=this._scrollPosition,d=this._scrollBottom;for(t?(e=this._physicalStart,C=s-a):(e=this._physicalEnd,C=M-d);H=this._getPhysicalSizeIncrement(e),C-=H,!(V.length>=o||C<=r);)if(t){if(i+V.length+1>=this._virtualCount||a+H>=s-this._scrollOffset)break;V.push(e),a+=H,e=(e+1)%o}else{if(L-V.length<=0||a+this._physicalSize-H<=d)break;V.push(e),a-=H,e=e===0?o-1:e-1}return{indexes:V,physicalTop:a-this._scrollOffset}},_update(t,e){if(!(t&&t.length===0||this._physicalCount===0)){if(this._assignModels(t),this._updateMetrics(t),e)for(;e.length;){let C=e.pop();this._physicalTop-=this._getPhysicalSizeIncrement(C)}this._positionItems(),this._updateScrollerSize()}},_isClientFull(){return this._scrollBottom!==0&&this._physicalBottom-1>=this._scrollBottom&&this._physicalTop<=this._scrollPosition},_increasePoolIfNeeded(t){let C=this._clamp(this._physicalCount+t,c7,this._virtualCount-this._virtualStart)-this._physicalCount,H=Math.round(this._physicalCount*.5);if(!(C<0)){if(C>0){let V=window.performance.now();[].push.apply(this._physicalItems,this._createPool(C));for(let r=0;r<C;r++)this._physicalSizes.push(0);this._physicalCount+=C,this._physicalStart>this._physicalEnd&&this._isIndexRendered(this._focusedVirtualIndex)&&this._getPhysicalIndex(this._focusedVirtualIndex)<this._physicalEnd&&(this._physicalStart+=C),this._update(),this._templateCost=(window.performance.now()-V)/C,H=Math.round(this._physicalCount*.5)}this._virtualEnd>=this._virtualCount-1||H===0||(this._isClientFull()?this._physicalSize<this._optPhysicalSize&&this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,this._clamp(Math.round(50/this._templateCost),1,H)),y2):this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,H),y))}},_render(){if(!(!this.isAttached||!this._isVisible))if(this._physicalCount!==0){let t=this._getReusables(!0);this._physicalTop=t.physicalTop,this._virtualStart+=t.indexes.length,this._physicalStart+=t.indexes.length,this._update(t.indexes),this._update(),this._increasePoolIfNeeded(0)}else this._virtualCount>0&&(this.updateViewportBoundaries(),this._increasePoolIfNeeded(c7))},_itemsChanged(t){t.path==="items"&&(this._virtualStart=0,this._physicalTop=0,this._virtualCount=this.items?this.items.length:0,this._physicalIndexForKey={},this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._physicalItems||(this._physicalItems=[]),this._physicalSizes||(this._physicalSizes=[]),this._physicalStart=0,this._scrollTop>this._scrollOffset&&this._resetScrollPosition(0),this._debounce("_render",this._render,G))},_iterateItems(t,e){let C,H,V,r;if(arguments.length===2&&e){for(r=0;r<e.length;r++)if(C=e[r],H=this._computeVidx(C),(V=t.call(this,C,H))!=null)return V}else{for(C=this._physicalStart,H=this._virtualStart;C<this._physicalCount;C++,H++)if((V=t.call(this,C,H))!=null)return V;for(C=0;C<this._physicalStart;C++,H++)if((V=t.call(this,C,H))!=null)return V}},_computeVidx(t){return t>=this._physicalStart?this._virtualStart+(t-this._physicalStart):this._virtualStart+(this._physicalCount-this._physicalStart)+t},_positionItems(){this._adjustScrollPosition();let t=this._physicalTop;this._iterateItems(e=>{this.translate3d(0,`${t}px`,0,this._physicalItems[e]),t+=this._physicalSizes[e]})},_getPhysicalSizeIncrement(t){return this._physicalSizes[t]},_adjustScrollPosition(){let t=this._virtualStart===0?this._physicalTop:Math.min(this._scrollPosition+this._physicalTop,0);if(t!==0){this._physicalTop-=t;let e=this._scrollPosition;!q9&&e>0&&this._resetScrollPosition(e-t)}},_resetScrollPosition(t){this.scrollTarget&&t>=0&&(this._scrollTop=t,this._scrollPosition=this._scrollTop)},_updateScrollerSize(t){let e=this._physicalBottom+Math.max(this._virtualCount-this._physicalCount-this._virtualStart,0)*this._physicalAverage;this._estScrollHeight=e,(t||this._scrollHeight===0||this._scrollPosition>=e-this._physicalSize||Math.abs(e-this._scrollHeight)>=this._viewportHeight)&&(this.$.items.style.height=`${e}px`,this._scrollHeight=e)},scrollToIndex(t){if(typeof t!="number"||t<0||t>this.items.length-1||(x1(),this._physicalCount===0))return;t=this._clamp(t,0,this._virtualCount-1),(!this._isIndexRendered(t)||t>=this._maxVirtualStart)&&(this._virtualStart=t-1),this._assignModels(),this._updateMetrics(),this._physicalTop=this._virtualStart*this._physicalAverage;let e=this._physicalStart,C=this._virtualStart,H=0,V=this._hiddenContentSize;for(;C<t&&H<=V;)H+=this._getPhysicalSizeIncrement(e),e=(e+1)%this._physicalCount,C+=1;this._updateScrollerSize(!0),this._positionItems(),this._resetScrollPosition(this._physicalTop+this._scrollOffset+H),this._increasePoolIfNeeded(0),this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null},_resetAverage(){this._physicalAverage=0,this._physicalAverageCount=0},_resizeHandler(){this._debounce("_render",()=>{this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._isVisible?(this.updateViewportBoundaries(),this.toggleScrollListener(!0),this._resetAverage(),this._render()):this.toggleScrollListener(!1)},G)},_isIndexRendered(t){return t>=this._virtualStart&&t<=this._virtualEnd},_getPhysicalIndex(t){return(this._physicalStart+(t-this._virtualStart))%this._physicalCount},_clamp(t,e,C){return Math.min(C,Math.max(e,t))},_debounce(t,e,C){this._debouncers||(this._debouncers={}),this._debouncers[t]=h.debounce(this._debouncers[t],C,e.bind(this)),O2(this._debouncers[t])}};var Q9=1e5,x3=1e3,d2=class{constructor({createElements:e,updateElement:C,scrollTarget:H,scrollContainer:V,reorderElements:r,elementsContainer:L,__disableHeightPlaceholder:i}){this.isAttached=!0,this._vidxOffset=0,this.createElements=e,this.updateElement=C,this.scrollTarget=H,this.scrollContainer=V,this.reorderElements=r,this.elementsContainer=L||V,this.__disableHeightPlaceholder=i??!1,this._maxPages=1.3,this.__placeholderHeight=200,this.__elementHeightQueue=Array(10),this.timeouts={SCROLL_REORDER:500,PREVENT_OVERSCROLL:500,FIX_INVALID_ITEM_POSITIONING:100},this.__resizeObserver=new ResizeObserver(()=>this._resizeHandler()),getComputedStyle(this.scrollTarget).overflow==="visible"&&(this.scrollTarget.style.overflow="auto"),getComputedStyle(this.scrollContainer).position==="static"&&(this.scrollContainer.style.position="relative"),this.__resizeObserver.observe(this.scrollTarget),this.scrollTarget.addEventListener("scroll",()=>this._scrollHandler()),new ResizeObserver(([{contentRect:a}])=>{let M=a.width===0&&a.height===0;!M&&this.__scrollTargetHidden&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition),this.__scrollTargetHidden=M}).observe(this.scrollTarget),this.scrollTarget.addEventListener("virtualizer-element-focused",a=>this.__onElementFocused(a)),this.elementsContainer.addEventListener("focusin",()=>{this.scrollTarget.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:this.__getFocusedElement()}}))}),this.reorderElements&&(this.scrollTarget.addEventListener("mousedown",a=>{a.target===this.scrollTarget&&(this.__mouseDown=!0)}),this.scrollTarget.addEventListener("mouseup",()=>{this.__mouseDown=!1,this.__pendingReorder&&this.__reorderElements()}))}get scrollOffset(){return 0}get adjustedFirstVisibleIndex(){return this.firstVisibleIndex+this._vidxOffset}get adjustedLastVisibleIndex(){return this.lastVisibleIndex+this._vidxOffset}get _maxVirtualIndexOffset(){return this.size-this._virtualCount}__hasPlaceholders(){return this.__getVisibleElements().some(e=>e.__virtualizerPlaceholder)}scrollToIndex(e){if(typeof e!="number"||isNaN(e)||this.size===0||!this.scrollTarget.offsetHeight)return;delete this.__pendingScrollToIndex,this._physicalCount<=3&&this.flush(),e=this._clamp(e,0,this.size-1);let C=this.__getVisibleElements().length,H=Math.floor(e/this.size*this._virtualCount);this._virtualCount-H<C?(H=this._virtualCount-(this.size-e),this._vidxOffset=this._maxVirtualIndexOffset):H<C?e<x3?(H=e,this._vidxOffset=0):(H=x3,this._vidxOffset=e-H):this._vidxOffset=e-H,this.__skipNextVirtualIndexAdjust=!0,super.scrollToIndex(H),this.adjustedFirstVisibleIndex!==e&&this._scrollTop<this._maxScrollTop&&!this.grid&&(this._scrollTop-=this.__getIndexScrollOffset(e)||0),this._scrollHandler(),this.__hasPlaceholders()&&(this.__pendingScrollToIndex=e)}flush(){this.scrollTarget.offsetHeight!==0&&(this._resizeHandler(),x1(),this._scrollHandler(),this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.flush(),this.__scrollReorderDebouncer&&this.__scrollReorderDebouncer.flush(),this.__debouncerWheelAnimationFrame&&this.__debouncerWheelAnimationFrame.flush())}hostConnected(){this.scrollTarget.offsetParent&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition)}update(e=0,C=this.size-1){let H=[];this.__getVisibleElements().forEach(V=>{V.__virtualIndex>=e&&V.__virtualIndex<=C&&(this.__updateElement(V,V.__virtualIndex,!0),H.push(V))}),this.__afterElementsUpdated(H)}_updateMetrics(e){x1();let C=0,H=0,V=this._physicalAverageCount,r=this._physicalAverage;this._iterateItems((L,i)=>{H+=this._physicalSizes[L];let o=this._physicalSizes[L];this._physicalSizes[L]=Math.ceil(this.__getBorderBoxHeight(this._physicalItems[L])),this._physicalSizes[L]!==o&&(this.__resizeObserver.unobserve(this._physicalItems[L]),this.__resizeObserver.observe(this._physicalItems[L],{box:"border-box"})),C+=this._physicalSizes[L],this._physicalAverageCount+=this._physicalSizes[L]?1:0},e),this._physicalSize=this._physicalSize+C-H,this._physicalAverageCount!==V&&(this._physicalAverage=Math.round((r*V+C)/this._physicalAverageCount))}__getBorderBoxHeight(e){let C=getComputedStyle(e),H=parseFloat(C.height)||0;if(C.boxSizing==="border-box")return H;let V=parseFloat(C.paddingBottom)||0,r=parseFloat(C.paddingTop)||0,L=parseFloat(C.borderBottomWidth)||0,i=parseFloat(C.borderTopWidth)||0;return H+V+r+L+i}__updateElement(e,C,H){e.__virtualizerPlaceholder&&(e.style.paddingTop="",e.style.opacity="",e.__virtualizerPlaceholder=!1),!this.__preventElementUpdates&&(e.__lastUpdatedIndex!==C||H)&&(this.updateElement(e,C),e.__lastUpdatedIndex=C)}__afterElementsUpdated(e){this.__disableHeightPlaceholder||e.forEach(C=>{let H=C.offsetHeight;if(H===0)C.style.paddingTop=`${this.__placeholderHeight}px`,C.style.opacity="0",C.__virtualizerPlaceholder=!0,this.__placeholderClearDebouncer=h.debounce(this.__placeholderClearDebouncer,G,()=>this._resizeHandler());else{this.__elementHeightQueue.push(H),this.__elementHeightQueue.shift();let V=this.__elementHeightQueue.filter(r=>r!==void 0);this.__placeholderHeight=Math.round(V.reduce((r,L)=>r+L,0)/V.length)}}),this.__pendingScrollToIndex!==void 0&&!this.__hasPlaceholders()&&this.scrollToIndex(this.__pendingScrollToIndex)}__getIndexScrollOffset(e){let C=this.__getVisibleElements().find(H=>H.__virtualIndex===e);return C?this.scrollTarget.getBoundingClientRect().top-C.getBoundingClientRect().top:void 0}__restoreScrollOffset(e,C){let H=this.__getIndexScrollOffset(e);C!==void 0&&H!==void 0&&(this._scrollTop+=C-H)}get size(){return this.__size}set size(e){if(e===this.size)return;this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.cancel(),this._debouncers&&this._debouncers._increasePoolIfNeeded&&this._debouncers._increasePoolIfNeeded.cancel();let C=e>0&&this._scrollTop>0,H,V;C&&(H=this.adjustedFirstVisibleIndex,V=this.__getIndexScrollOffset(H)),this.__size=e,this.__preventElementUpdates=C,this._itemsChanged({path:"items"}),x1(),C&&(H=Math.min(H,e-1),this.scrollToIndex(H),this.__restoreScrollOffset(H,V)),this.__preventElementUpdates=!1,this._isVisible||this._assignModels(),this.elementsContainer.children.length||requestAnimationFrame(()=>this._resizeHandler()),this._updateScrollerSize(!0),this._resizeHandler(),x1(),this._debounce("_update",this._update,y)}get _scrollTop(){return this.scrollTarget.scrollTop}set _scrollTop(e){this.scrollTarget.scrollTop=e}get items(){return{length:Math.min(this.size,Q9)}}get offsetHeight(){return this.scrollTarget.offsetHeight}get $(){return{items:this.scrollContainer}}updateViewportBoundaries(){let e=window.getComputedStyle(this.scrollTarget);this._scrollerPaddingTop=this.scrollTarget===this?0:parseInt(e["padding-top"],10),this._isRTL=e.direction==="rtl",this._viewportWidth=this.elementsContainer.offsetWidth,this._viewportHeight=this.scrollTarget.offsetHeight}setAttribute(){}_createPool(e){let C=this.createElements(e),H=document.createDocumentFragment();return C.forEach(V=>{V.style.position="absolute",H.appendChild(V),this.__resizeObserver.observe(V,{box:"border-box"})}),this.elementsContainer.appendChild(H),C}_assignModels(e){let C=[];this._iterateItems((H,V)=>{let r=this._physicalItems[H];r.hidden=V>=this.size,r.hidden?delete r.__lastUpdatedIndex:(r.__virtualIndex=V+(this._vidxOffset||0),this.__updateElement(r,r.__virtualIndex),C.push(r))},e),this.__afterElementsUpdated(C)}_isClientFull(){return setTimeout(()=>{this.__clientFull=!0}),this.__clientFull||super._isClientFull()}translate3d(e,C,H,V){V.style.transform=`translateY(${C})`}toggleScrollListener(){}__getFocusedElement(e=this.__getVisibleElements()){let C=document.activeElement;for(;C?.shadowRoot?.activeElement;)C=C.shadowRoot.activeElement;for(;C&&!e.includes(C);)C=C.assignedSlot||C.parentNode||C.host;return C}__nextFocusableSiblingMissing(e,C){return C.indexOf(e)===C.length-1&&this.size>e.__virtualIndex+1}__previousFocusableSiblingMissing(e,C){return C.indexOf(e)===0&&e.__virtualIndex>0}__onElementFocused(e){if(!this.reorderElements)return;let C=e.detail.element;if(!C)return;let H=this.__getVisibleElements();(this.__previousFocusableSiblingMissing(C,H)||this.__nextFocusableSiblingMissing(C,H))&&this.flush();let V=this.__getVisibleElements();this.__nextFocusableSiblingMissing(C,V)?(this._scrollTop+=Math.ceil(C.getBoundingClientRect().bottom)-Math.floor(this.scrollTarget.getBoundingClientRect().bottom-1),this.flush()):this.__previousFocusableSiblingMissing(C,V)&&(this._scrollTop-=Math.ceil(this.scrollTarget.getBoundingClientRect().top+1)-Math.floor(C.getBoundingClientRect().top),this.flush())}_scrollHandler(){if(this.scrollTarget.offsetHeight===0)return;this._adjustVirtualIndexOffset(this._scrollTop-this._scrollPosition);let e=this._scrollTop-this._scrollPosition;if(super._scrollHandler(),this._physicalCount!==0){let C=e>=0,H=this._getReusables(!C);H.indexes.length&&(this._physicalTop=H.physicalTop,C?(this._virtualStart-=H.indexes.length,this._physicalStart-=H.indexes.length):(this._virtualStart+=H.indexes.length,this._physicalStart+=H.indexes.length),this._resizeHandler())}e&&(this.__fixInvalidItemPositioningDebouncer=h.debounce(this.__fixInvalidItemPositioningDebouncer,P.after(this.timeouts.FIX_INVALID_ITEM_POSITIONING),()=>this.__fixInvalidItemPositioning()),this.__overscrollDebouncer?.isActive()||(this.scrollTarget.style.overscrollBehavior="none"),this.__overscrollDebouncer=h.debounce(this.__overscrollDebouncer,P.after(this.timeouts.PREVENT_OVERSCROLL),()=>{this.scrollTarget.style.overscrollBehavior=null})),this.reorderElements&&(this.__scrollReorderDebouncer=h.debounce(this.__scrollReorderDebouncer,P.after(this.timeouts.SCROLL_REORDER),()=>this.__reorderElements())),this._scrollPosition===0&&this.firstVisibleIndex!==0&&Math.abs(e)>0&&this.scrollToIndex(0)}_resizeHandler(){super._resizeHandler();let e=this.adjustedLastVisibleIndex===this.size-1,C=this._physicalTop-this._scrollPosition;if(e&&C>0){let H=Math.ceil(C/this._physicalAverage);this._virtualStart=Math.max(0,this._virtualStart-H),this._physicalStart=Math.max(0,this._physicalStart-H),super.scrollToIndex(this._virtualCount-1),this.scrollTarget.scrollTop=this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight}}__fixInvalidItemPositioning(){if(!this.scrollTarget.isConnected)return;let e=this._physicalTop>this._scrollTop,C=this._physicalBottom<this._scrollBottom,H=this.adjustedFirstVisibleIndex===0,V=this.adjustedLastVisibleIndex===this.size-1;if(e&&!H||C&&!V){let r=C,L=this._ratio;this._ratio=0,this._scrollPosition=this._scrollTop+(r?-1:1),this._scrollHandler(),this._ratio=L}}_increasePoolIfNeeded(e){if(this._physicalCount>2&&this._physicalAverage>0&&e>0){let H=Math.ceil(this._optPhysicalSize/this._physicalAverage)-this._physicalCount;super._increasePoolIfNeeded(Math.max(e,Math.min(100,H)))}else super._increasePoolIfNeeded(e)}get _optPhysicalSize(){let e=super._optPhysicalSize;return e<=0||this.__hasPlaceholders()?e:e+this.__getItemHeightBuffer()}__getItemHeightBuffer(){if(this._physicalCount===0)return 0;let e=Math.ceil(this._viewportHeight*(this._maxPages-1)/2),C=Math.max(...this._physicalSizes);return C>Math.min(...this._physicalSizes)?Math.max(0,C-e):0}__getVisibleElements(){return Array.from(this.elementsContainer.children).filter(e=>!e.hidden)}__reorderElements(){if(this.__mouseDown){this.__pendingReorder=!0;return}this.__pendingReorder=!1;let e=this._virtualStart+(this._vidxOffset||0),C=this.__getVisibleElements(),H=this.__getFocusedElement(C)||C[0];if(!H)return;let V=H.__virtualIndex-e,r=C.indexOf(H)-V;if(r>0)for(let L=0;L<r;L++)this.elementsContainer.appendChild(C[L]);else if(r<0)for(let L=C.length+r;L<C.length;L++)this.elementsContainer.insertBefore(C[L],C[0]);if(U1){let{transform:L}=this.scrollTarget.style;this.scrollTarget.style.transform="translateZ(0)",setTimeout(()=>{this.scrollTarget.style.transform=L})}}_adjustVirtualIndexOffset(e){let C=this._maxVirtualIndexOffset;if(this._virtualCount>=this.size)this._vidxOffset=0;else if(this.__skipNextVirtualIndexAdjust)this.__skipNextVirtualIndexAdjust=!1;else if(Math.abs(e)>1e4){let H=this._scrollTop/(this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight);this._vidxOffset=Math.round(H*C)}else{let H=this._vidxOffset,V=x3,r=100,L,i,o=()=>{L=this.adjustedFirstVisibleIndex,i=this.__getIndexScrollOffset(L)};this._scrollTop===0?H!==0&&(o(),this._vidxOffset=0,super.scrollToIndex(0)):this.firstVisibleIndex<V&&this._vidxOffset>0&&(o(),this._vidxOffset-=Math.min(this._vidxOffset,r),super.scrollToIndex(this.firstVisibleIndex+(H-this._vidxOffset))),this._scrollTop>=this._maxScrollTop&&this._maxScrollTop>0?H!==C&&(o(),this._vidxOffset=C,super.scrollToIndex(this._virtualCount-1)):this.firstVisibleIndex>this._virtualCount-V&&this._vidxOffset<C&&(o(),this._vidxOffset+=Math.min(C-this._vidxOffset,r),super.scrollToIndex(this.firstVisibleIndex-(this._vidxOffset-H))),L!==void 0&&this.__restoreScrollOffset(L,i)}}};Object.setPrototypeOf(d2.prototype,u7);var i5=class{constructor(e){this.__adapter=new d2(e)}get firstVisibleIndex(){return this.__adapter.adjustedFirstVisibleIndex}get lastVisibleIndex(){return this.__adapter.adjustedLastVisibleIndex}get size(){return this.__adapter.size}set size(e){this.__adapter.size=e}scrollToIndex(e){this.__adapter.scrollToIndex(e)}update(e=0,C=this.size-1){this.__adapter.update(e,C)}flush(){this.__adapter.flush()}hostConnected(){this.__adapter.hostConnected()}};var v7=t=>class extends t{static get properties(){return{accessibleName:{type:String}}}static get observers(){return["__a11yUpdateGridSize(size, _columnTree, __emptyState)"]}__a11yGetHeaderRowCount(C){return C.filter(H=>H.some(V=>V.headerRenderer||V.path&&V.header!==null||V.header)).length}__a11yGetFooterRowCount(C){return C.filter(H=>H.some(V=>V.footerRenderer)).length}__a11yUpdateGridSize(C,H,V){if(C===void 0||H===void 0)return;let r=this.__a11yGetHeaderRowCount(H),L=this.__a11yGetFooterRowCount(H),o=(V?1:C)+r+L;this.$.table.setAttribute("aria-rowcount",o);let a=H[H.length-1],M=V?1:o&&a?.length||0;this.$.table.setAttribute("aria-colcount",M),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows()}__a11yUpdateHeaderRows(){B(this.$.header,(C,H)=>{C.setAttribute("aria-rowindex",H+1)})}__a11yUpdateFooterRows(){B(this.$.footer,(C,H)=>{C.setAttribute("aria-rowindex",this.__a11yGetHeaderRowCount(this._columnTree)+this.size+H+1)})}__a11yUpdateRowRowindex(C){C.setAttribute("aria-rowindex",C.index+this.__a11yGetHeaderRowCount(this._columnTree)+1)}__a11yUpdateRowSelected(C,H){C.setAttribute("aria-selected",!!H),L1(C,V=>{V.setAttribute("aria-selected",!!H)})}__a11yUpdateRowExpanded(C){let H=d7(C);this.__isRowExpandable(C)?(C.setAttribute("aria-expanded","false"),H&&H.setAttribute("aria-expanded","false")):this.__isRowCollapsible(C)?(C.setAttribute("aria-expanded","true"),H&&H.setAttribute("aria-expanded","true")):(C.removeAttribute("aria-expanded"),H&&H.removeAttribute("aria-expanded"))}__a11yUpdateRowLevel(C,H){H>0||this.__isRowCollapsible(C)||this.__isRowExpandable(C)?C.setAttribute("aria-level",H+1):C.removeAttribute("aria-level")}__a11ySetRowDetailsCell(C,H){L1(C,V=>{V!==H&&V.setAttribute("aria-controls",H.id)})}__a11yUpdateCellColspan(C,H){C.setAttribute("aria-colspan",Number(H))}__a11yUpdateSorters(){Array.from(this.querySelectorAll("vaadin-grid-sorter")).forEach(C=>{let H=C.parentNode;for(;H&&H.localName!=="vaadin-grid-cell-content";)H=H.parentNode;H?.assignedSlot&&H.assignedSlot.parentNode.setAttribute("aria-sort",{asc:"ascending",desc:"descending"}[String(C.direction)]||"none")})}};var f3=t=>t.offsetParent&&!t.part.contains("body-cell")&&i3(t)&&getComputedStyle(t).visibility!=="hidden",h7=t=>class extends t{static get properties(){return{activeItem:{type:Object,notify:!0,value:null,sync:!0}}}ready(){super.ready(),this.$.scroller.addEventListener("click",this._onClick.bind(this)),this.addEventListener("cell-activate",this._activateItem.bind(this)),this.addEventListener("row-activate",this._activateItem.bind(this))}_activateItem(C){let H=C.detail.model,V=H?H.item:null;V&&(this.activeItem=this._itemsEqual(this.activeItem,V)?null:V)}_shouldPreventCellActivationOnClick(C){let{cell:H}=this._getGridEventLocation(C);return C.defaultPrevented||C.skipCellActivate||!H||H.part.contains("details-cell")||H===this.$.emptystatecell||H._content.contains(this.getRootNode().activeElement)||this._isFocusable(C.target)||C.target instanceof HTMLLabelElement}_onClick(C){if(this._shouldPreventCellActivationOnClick(C))return;let{cell:H}=this._getGridEventLocation(C);H&&this.dispatchEvent(new CustomEvent("cell-activate",{detail:{model:this.__getRowModel(H.parentElement)}}))}_isFocusable(C){return f3(C)}};function q1(t,e){return t.split(".").reduce((C,H)=>C[H],e)}function x7(t,e,C){if(C.length===0)return!1;let H=!0;return t.forEach(({path:V})=>{if(!V||V.indexOf(".")===-1)return;let r=V.replace(/\.[^.]*$/u,"");q1(r,C[0])===void 0&&(console.warn(`Path "${V}" used for ${e} does not exist in all of the items, ${e} is disabled.`),H=!1)}),H}function o5(t){return[void 0,null].indexOf(t)>=0?"":isNaN(t)?t.toString():t}function f7(t,e){return t=o5(t),e=o5(e),t<e?-1:t>e?1:0}function K9(t,e){return t.sort((C,H)=>e.map(V=>V.direction==="asc"?f7(q1(V.path,C),q1(V.path,H)):V.direction==="desc"?f7(q1(V.path,H),q1(V.path,C)):0).reduce((V,r)=>V!==0?V:r,0))}function X9(t,e){return t.filter(C=>e.every(H=>{let V=o5(q1(H.path,C)),r=o5(H.value).toString().toLowerCase();return V.toString().toLowerCase().includes(r)}))}var Z7=t=>(e,C)=>{let H=t?[...t]:[];e.filters&&x7(e.filters,"filtering",H)&&(H=X9(H,e.filters)),Array.isArray(e.sortOrders)&&e.sortOrders.length&&x7(e.sortOrders,"sorting",H)&&(H=K9(H,e.sortOrders));let V=Math.min(H.length,e.pageSize),r=e.page*V,L=r+V,i=H.slice(r,L);C(i,H.length)};var S7=t=>class extends t{static get properties(){return{items:{type:Array,sync:!0}}}static get observers(){return["__dataProviderOrItemsChanged(dataProvider, items, isAttached, items.*)"]}__setArrayDataProvider(C){let H=Z7(this.items,{});H.__items=C,this._arrayDataProvider=H,this.size=C.length,this.dataProvider=H}_onDataProviderPageReceived(){super._onDataProviderPageReceived(),this._arrayDataProvider&&(this.size=this._flatSize)}__dataProviderOrItemsChanged(C,H,V){V&&(this._arrayDataProvider?C!==this._arrayDataProvider?(this._arrayDataProvider=void 0,this.items=void 0):H?this._arrayDataProvider.__items===H?this.clearCache():this.__setArrayDataProvider(H):(this._arrayDataProvider=void 0,this.dataProvider=void 0,this.size=0,this.clearCache()):H&&this.__setArrayDataProvider(H))}};var g7=t=>class extends t{static get properties(){return{__pendingRecalculateColumnWidths:{type:Boolean,value:!0}}}static get observers(){return["__dataProviderChangedAutoWidth(dataProvider)","__columnTreeChangedAutoWidth(_columnTree)","__flatSizeChangedAutoWidth(_flatSize)"]}updated(e){super.updated(e),e.has("__hostVisible")&&!e.get("__hostVisible")&&this.__tryToRecalculateColumnWidthsIfPending()}__dataProviderChangedAutoWidth(e){this.__hasHadRenderedRowsForColumnWidthCalculation||this.recalculateColumnWidths()}__columnTreeChangedAutoWidth(e){queueMicrotask(()=>this.recalculateColumnWidths())}__flatSizeChangedAutoWidth(e){requestAnimationFrame(()=>{e&&!this.__hasHadRenderedRowsForColumnWidthCalculation?this.recalculateColumnWidths():this.__tryToRecalculateColumnWidthsIfPending()})}_onDataProviderPageLoaded(){super._onDataProviderPageLoaded(),this.__tryToRecalculateColumnWidthsIfPending()}_updateFrozenColumn(){super._updateFrozenColumn(),this.__tryToRecalculateColumnWidthsIfPending()}__getIntrinsicWidth(e){return this.__intrinsicWidthCache.has(e)||this.__calculateAndCacheIntrinsicWidths([e]),this.__intrinsicWidthCache.get(e)}__getDistributedWidth(e,C){if(e==null||e===this)return 0;let H=Math.max(this.__getIntrinsicWidth(e),this.__getDistributedWidth(this.__getParentColumnGroup(e),e));if(!C)return H;let V=e,r=H,L=V._visibleChildColumns.map(M=>this.__getIntrinsicWidth(M)).reduce((M,s)=>M+s,0),i=Math.max(0,r-L),a=this.__getIntrinsicWidth(C)/L*i;return this.__getIntrinsicWidth(C)+a}_recalculateColumnWidths(){this.__virtualizer.flush(),[...this.$.header.children,...this.$.footer.children].forEach(r=>{r.__debounceUpdateHeaderFooterRowVisibility&&r.__debounceUpdateHeaderFooterRowVisibility.flush()}),this.__hasHadRenderedRowsForColumnWidthCalculation||=this._getRenderedRows().length>0,this.__intrinsicWidthCache=new Map;let e=this._firstVisibleIndex,C=this._lastVisibleIndex;this.__viewportRowsCache=this._getRenderedRows().filter(r=>r.index>=e&&r.index<=C);let H=this.__getAutoWidthColumns(),V=new Set;for(let r of H){let L=this.__getParentColumnGroup(r);for(;L&&!V.has(L);)V.add(L),L=this.__getParentColumnGroup(L)}this.__calculateAndCacheIntrinsicWidths([...H,...V]),H.forEach(r=>{r.width=`${this.__getDistributedWidth(r)}px`}),this.__intrinsicWidthCache.clear()}__getParentColumnGroup(e){let C=(e.assignedSlot||e).parentElement;return C&&C!==this?C:null}__setVisibleCellContentAutoWidth(e,C){e._allCells.filter(H=>this.$.items.contains(H)?this.__viewportRowsCache.includes(H.parentElement):!0).forEach(H=>{H.__measuringAutoWidth=C,H.__measuringAutoWidth?(H.__originalWidth=H.style.width,H.style.width="auto",H.style.position="absolute"):(H.style.width=H.__originalWidth,delete H.__originalWidth,H.style.position="")}),C?this.$.scroller.setAttribute("measuring-auto-width",""):this.$.scroller.removeAttribute("measuring-auto-width")}__getAutoWidthCellsMaxWidth(e){return e._allCells.reduce((C,H)=>H.__measuringAutoWidth?Math.max(C,H.offsetWidth+1):C,0)}__calculateAndCacheIntrinsicWidths(e){e.forEach(C=>this.__setVisibleCellContentAutoWidth(C,!0)),e.forEach(C=>{let H=this.__getAutoWidthCellsMaxWidth(C);this.__intrinsicWidthCache.set(C,H)}),e.forEach(C=>this.__setVisibleCellContentAutoWidth(C,!1))}recalculateColumnWidths(){if(!this.__isReadyForColumnWidthCalculation()){this.__pendingRecalculateColumnWidths=!0;return}this._recalculateColumnWidths()}__tryToRecalculateColumnWidthsIfPending(){this.__pendingRecalculateColumnWidths&&(this.__pendingRecalculateColumnWidths=!1,this.recalculateColumnWidths())}__getAutoWidthColumns(){return this._getColumns().filter(e=>!e.hidden&&e.autoWidth)}__isReadyForColumnWidthCalculation(){if(!this._columnTree)return!1;let e=this.__getAutoWidthColumns().filter(L=>!customElements.get(L.localName));if(e.length)return Promise.all(e.map(L=>customElements.whenDefined(L.localName))).then(()=>{this.__tryToRecalculateColumnWidthsIfPending()}),!1;let C=[...this.$.items.children].some(L=>L.index===void 0),H=this._debouncerHiddenChanged&&this._debouncerHiddenChanged.isActive(),V=this.__debounceUpdateFrozenColumn&&this.__debounceUpdateFrozenColumn.isActive(),r=this.clientHeight>0;return!this._dataProviderController.isLoading()&&!C&&!t1(this)&&!H&&!V&&r}};var _7=t=>class extends t{static get properties(){return{columnReorderingAllowed:{type:Boolean,value:!1},_orderBaseScope:{type:Number,value:1e7}}}static get observers(){return["_updateOrders(_columnTree)"]}ready(){super.ready(),g1(this,"track",this._onTrackEvent),this._reorderGhost=this.shadowRoot.querySelector('[part="reorder-ghost"]'),this.addEventListener("touchstart",this._onTouchStart.bind(this)),this.addEventListener("touchmove",this._onTouchMove.bind(this)),this.addEventListener("touchend",this._onTouchEnd.bind(this)),this.addEventListener("contextmenu",this._onContextMenu.bind(this))}_onContextMenu(C){this.hasAttribute("reordering")&&(C.preventDefault(),G1||this._onTrackEnd())}_cancelReorderForMultiTouch(C){return C.touches.length>1?(clearTimeout(this._startTouchReorderTimeout),this._draggedColumn&&this._onTrackEnd(),!0):!1}_onTouchStart(C){this._cancelReorderForMultiTouch(C)||(this._startTouchReorderTimeout=setTimeout(()=>{this._onTrackStart({detail:{x:C.touches[0].clientX,y:C.touches[0].clientY}})},100))}_onTouchMove(C){this._cancelReorderForMultiTouch(C)||(this._draggedColumn&&C.preventDefault(),clearTimeout(this._startTouchReorderTimeout))}_onTouchEnd(){clearTimeout(this._startTouchReorderTimeout),this._onTrackEnd()}_onTrackEvent(C){if(C.detail.state==="start"){let H=C.composedPath(),V=H[H.indexOf(this.$.header)-2];if(!V||!V._content||V._content.contains(this.getRootNode().activeElement)||this.$.scroller.hasAttribute("column-resizing"))return;this._touchDevice||this._onTrackStart(C)}else C.detail.state==="track"?this._onTrack(C):C.detail.state==="end"&&this._onTrackEnd(C)}_onTrackStart(C){if(!this.columnReorderingAllowed)return;let H=C.composedPath?.();if(H?.slice(0,Math.max(0,H.indexOf(this))).some(r=>r.draggable))return;let V=this._cellFromPoint(C.detail.x,C.detail.y);if(!(!V||!V.part.contains("header-cell"))){for(this.toggleAttribute("reordering",!0),this._draggedColumn=V._column;this._draggedColumn.parentElement.childElementCount===1;)this._draggedColumn=this._draggedColumn.parentElement;this._setSiblingsReorderStatus(this._draggedColumn,"allowed"),this._draggedColumn._reorderStatus="dragging",this._updateGhost(V),this._reorderGhost.style.visibility="visible",this._updateGhostPosition(C.detail.x,this._touchDevice?C.detail.y-50:C.detail.y),this._autoScroller()}}_onTrack(C){if(!this._draggedColumn)return;let H=this._cellFromPoint(C.detail.x,C.detail.y);if(!H)return;let V=this._getTargetColumn(H,this._draggedColumn);if(this._isSwapAllowed(this._draggedColumn,V)&&this._isSwappableByPosition(V,C.detail.x)){let r=this._columnTree.findIndex(M=>M.includes(V)),L=this._getColumnsInOrder(r),i=L.indexOf(this._draggedColumn),o=L.indexOf(V),a=i<o?1:-1;for(let M=i;M!==o;M+=a)this._swapColumnOrders(this._draggedColumn,L[M+a])}this._updateGhostPosition(C.detail.x,this._touchDevice?C.detail.y-50:C.detail.y),this._lastDragClientX=C.detail.x}_onTrackEnd(){this._draggedColumn&&(this.toggleAttribute("reordering",!1),this._draggedColumn._reorderStatus="",this._setSiblingsReorderStatus(this._draggedColumn,""),this._draggedColumn=null,this._lastDragClientX=null,this._reorderGhost.style.visibility="hidden",this.dispatchEvent(new CustomEvent("column-reorder",{detail:{columns:this._getColumnsInOrder()}})))}_getColumnsInOrder(C=this._columnTree.length-1){return this._columnTree[C].filter(H=>!H.hidden).sort((H,V)=>H._order-V._order)}_cellFromPoint(C=0,H=0){this._draggedColumn||this.$.scroller.toggleAttribute("no-content-pointer-events",!0);let V=this.shadowRoot.elementFromPoint(C,H);return this.$.scroller.toggleAttribute("no-content-pointer-events",!1),this._getCellFromElement(V)}_getCellFromElement(C){if(C){if(C._column)return C;let{parentElement:H}=C;if(H?._focusButton===C)return H}return null}_updateGhostPosition(C,H){let V=this._reorderGhost.getBoundingClientRect(),r=C-V.width/2,L=H-V.height/2,i=parseInt(this._reorderGhost._left||0),o=parseInt(this._reorderGhost._top||0);this._reorderGhost._left=i-(V.left-r),this._reorderGhost._top=o-(V.top-L),this._reorderGhost.style.transform=`translate(${this._reorderGhost._left}px, ${this._reorderGhost._top}px)`}_updateGhost(C){let H=this._reorderGhost;H.textContent=C._content.innerText;let V=window.getComputedStyle(C);return["boxSizing","display","width","height","background","alignItems","padding","border","flex-direction","overflow"].forEach(r=>{H.style[r]=V[r]}),H}_updateOrders(C){C!==void 0&&(C[0].forEach(H=>{H._order=0}),s7(C[0],this._orderBaseScope,0))}_resetColumnOrder(){this._columnTree===void 0||this._columnTree.every(H=>H.every((V,r)=>r===0||V._order>=H[r-1]._order))||(this._columnTree=this._getColumnTree())}_setSiblingsReorderStatus(C,H){B(C.parentNode,V=>{/column/u.test(V.localName)&&this._isSwapAllowed(V,C)&&(V._reorderStatus=H)})}_autoScroller(){if(this._lastDragClientX){let C=this._lastDragClientX-this.getBoundingClientRect().right+50,H=this.getBoundingClientRect().left-this._lastDragClientX+50;C>0?this.$.table.scrollLeft+=C/10:H>0&&(this.$.table.scrollLeft-=H/10)}this._draggedColumn&&setTimeout(()=>this._autoScroller(),10)}_isSwapAllowed(C,H){if(C&&H){let V=C!==H,r=C.parentElement===H.parentElement,L=C.frozen&&H.frozen||C.frozenToEnd&&H.frozenToEnd||!C.frozen&&!C.frozenToEnd&&!H.frozen&&!H.frozenToEnd;return V&&r&&L}}_isSwappableByPosition(C,H){let V=Array.from(this.$.header.querySelectorAll('tr:not([hidden]) [part~="cell"]')).find(i=>C.contains(i._column)),r=this.$.header.querySelector("tr:not([hidden]) [reorder-status=dragging]").getBoundingClientRect(),L=V.getBoundingClientRect();return L.left>r.left?H>L.right-r.width:H<L.left+r.width}_swapColumnOrders(C,H){[C._order,H._order]=[H._order,C._order];let[V,r]=C._order<H._order?[C,H]:[H,C];[...this.$.header.children,...this.$.footer.children,...this.$.items.children,this.$.sizer].forEach(L=>{let i=$(L),o=i.filter(M=>V.contains(M._column)),a=i.find(M=>r.contains(M._column));o.forEach(M=>a.before(M)),L.__cells&&(L.__cells=L.__cells.toSorted((M,s)=>M._column._order-s._column._order))}),this._debounceUpdateFrozenColumn(),this._updateFirstAndLastColumn()}_getTargetColumn(C,H){if(C&&H){let V=C._column;for(;V.parentElement!==H.parentElement&&V!==this;)V=V.parentElement;return V.parentElement===H.parentElement?V:C._column}}};var b7=t=>class extends t{ready(){super.ready();let C=this.$.scroller;g1(C,"track",this._onHeaderTrack.bind(this)),C.addEventListener("touchstart",H=>{H.touches.length>1&&C.removeAttribute("column-resizing")}),C.addEventListener("touchmove",H=>{if(H.touches.length>1){C.removeAttribute("column-resizing");return}C.hasAttribute("column-resizing")&&H.preventDefault()}),C.addEventListener("contextmenu",H=>H.target.part.contains("resize-handle")&&H.preventDefault()),C.addEventListener("mousedown",H=>H.target.part.contains("resize-handle")&&H.preventDefault())}_onHeaderTrack(C){let H=C.target;if(H.part.contains("resize-handle")){if(C.detail.state!=="start"&&!this.$.scroller.hasAttribute("column-resizing"))return;let r=H.parentElement._column;for(this.$.scroller.toggleAttribute("column-resizing",!0);r.localName==="vaadin-grid-column-group";)r=r._childColumns.slice(0).sort((s,d)=>s._order-d._order).filter(s=>!s.hidden).pop();let L=this.__isRTL,i=C.detail.x,o=Array.from(this.$.header.querySelectorAll('[part~="row"]:last-child [part~="cell"]')),a=o.find(s=>s._column===r);if(a.offsetWidth){let s=getComputedStyle(a._content),d=10+parseInt(s.paddingLeft)+parseInt(s.paddingRight)+parseInt(s.borderLeftWidth)+parseInt(s.borderRightWidth)+parseInt(s.marginLeft)+parseInt(s.marginRight),u,b=a.offsetWidth,v=a.getBoundingClientRect();a.hasAttribute("frozen-to-end")?u=b+(L?i-v.right:v.left-i):u=b+(L?v.left-i:i-v.right),r.width=`${Math.max(d,u)}px`,r.flexGrow=0}o.slice(0,o.indexOf(a)).forEach(s=>{s._column.width=`${s.offsetWidth}px`,s._column.flexGrow=0});let M=this._frozenToEndCells[0];if(M&&this.$.table.scrollWidth>this.$.table.offsetWidth){let s=M.getBoundingClientRect(),d=i-(L?s.right:s.left);(L&&d<=0||!L&&d>=0)&&(this.$.table.scrollLeft+=d)}C.detail.state==="end"&&(this.$.scroller.toggleAttribute("column-resizing",!1),this.dispatchEvent(new CustomEvent("column-resize",{detail:{resizedColumn:r}}))),this._resizeHandler()}}};var a5=class t{context;items=[];pendingRequests={};#e={};#V;#C=0;#H=0;constructor(e,C,H,V,r){this.context=e,this.pageSize=C,this.size=H,this.parentCache=V,this.parentCacheIndex=r,this.#H=H||0}get parentItem(){return this.parentCache&&this.parentCache.items[this.parentCacheIndex]}get subCaches(){return Object.values(this.#e)}get isLoading(){return Object.keys(this.pendingRequests).length>0?!0:this.subCaches.some(e=>e.isLoading)}get flatSize(){return this.#H}get pageSize(){return this.#V}set pageSize(e){this.#V=e,this.pendingRequests={},this.subCaches.forEach(C=>{C.pageSize=e})}get size(){return this.#C}set size(e){if(this.#C!==e){if(this.#C=e,this.context.placeholder!==void 0){this.items.length=e||0;for(let H=0;H<e;H++)this.items[H]||=this.context.placeholder}this.items.length>e&&(this.items.length=e||0),Object.keys(this.pendingRequests).forEach(H=>{parseInt(H)*this.pageSize>=this.size&&delete this.pendingRequests[H]})}}recalculateFlatSize(){this.#H=!this.parentItem||this.context.isExpanded(this.parentItem)?this.size+this.subCaches.reduce((e,C)=>(C.recalculateFlatSize(),e+C.flatSize),0):0}setPage(e,C){let H=e*this.pageSize;C.forEach((V,r)=>{let L=H+r;(this.size===void 0||L<this.size)&&(this.items[L]=V)})}getSubCache(e){return this.#e[e]}removeSubCache(e){delete this.#e[e]}removeSubCaches(){this.#e={}}createSubCache(e){let C=new t(this.context,this.pageSize,0,this,e);return this.#e[e]=C,C}getFlatIndex(e){let C=Math.max(0,Math.min(this.size-1,e));return this.subCaches.reduce((H,V)=>{let r=V.parentCacheIndex;return C>r?H+V.flatSize:H},C)}};function Z3(t,e,C=0){let H=e;for(let V of t.subCaches){let r=V.parentCacheIndex;if(H<=r)break;if(H<=r+V.flatSize)return Z3(V,H-r-1,C+1);H-=V.flatSize}return{cache:t,item:t.items[H],index:H,page:Math.floor(H/t.pageSize),level:C}}function S3({getItemId:t},e,C,H=0,V=0){for(let r=0;r<e.items.length;r++){let L=e.items[r];if(L&&t(L)===t(C))return{cache:e,level:H,item:L,index:r,page:Math.floor(r/e.pageSize),subCache:e.getSubCache(r),flatIndex:V+e.getFlatIndex(r)}}for(let r of e.subCaches){let L=V+e.getFlatIndex(r.parentCacheIndex),i=S3({getItemId:t},r,C,H+1,L+1);if(i)return i}}function g3(t,[e,...C],H=0){e===1/0&&(e=t.size-1);let V=t.getFlatIndex(e),r=t.getSubCache(e);return r?.flatSize>0&&C.length?g3(r,C,H+V+1):H+V}var M5=class extends EventTarget{host;dataProvider;dataProviderParams;isExpanded;getItemId;rootCache;placeholder;isPlaceholder;constructor(e,{size:C,pageSize:H,isExpanded:V,getItemId:r,isPlaceholder:L,placeholder:i,dataProvider:o,dataProviderParams:a}){super(),this.host=e,this.getItemId=r,this.isExpanded=V,this.placeholder=i,this.isPlaceholder=L,this.dataProvider=o,this.dataProviderParams=a,this.rootCache=this.#V(H,C)}get flatSize(){return this.rootCache.flatSize}get pageSize(){return this.rootCache.pageSize}get#e(){return{isExpanded:this.isExpanded,placeholder:this.placeholder}}isLoading(){return this.rootCache.isLoading}setPageSize(e){this.rootCache.pageSize=e}setDataProvider(e){this.dataProvider=e}recalculateFlatSize(){this.rootCache.recalculateFlatSize()}clearCache(){this.rootCache=this.#V(this.rootCache.pageSize,this.rootCache.size)}getFlatIndexContext(e){return Z3(this.rootCache,e)}getItemContext(e){return S3({getItemId:this.getItemId},this.rootCache,e)}getFlatIndexByPath(e){return g3(this.rootCache,e)}ensureFlatIndexLoaded(e){let{cache:C,page:H,item:V}=this.getFlatIndexContext(e);this.#H(V)||this.#C(C,H)}ensureFlatIndexHierarchy(e){let{cache:C,item:H,index:V}=this.getFlatIndexContext(e);if(this.#H(H)&&this.isExpanded(H)&&!C.getSubCache(V)){let r=C.createSubCache(V);this.#C(r,0)}}loadFirstPage(){this.#C(this.rootCache,0)}_shouldLoadCachePage(e,C){return!0}#V(e,C){return new a5(this.#e,e,C)}#C(e,C){if(!this.dataProvider||e.pendingRequests[C]||!this._shouldLoadCachePage(e,C))return;let H={page:C,pageSize:e.pageSize,parentItem:e.parentItem};this.dataProviderParams&&(H={...H,...this.dataProviderParams()});let V=(r,L)=>{e.pendingRequests[C]===V&&(L!==void 0?e.size=L:H.parentItem&&(e.size=r.length),e.setPage(C,r),this.recalculateFlatSize(),this.dispatchEvent(new CustomEvent("page-received")),delete e.pendingRequests[C],this.dispatchEvent(new CustomEvent("page-loaded")))};e.pendingRequests[C]=V,this.dispatchEvent(new CustomEvent("page-requested")),this.dataProvider(H,V)}#H(e){return this.isPlaceholder?!this.isPlaceholder(e):this.placeholder?e!==this.placeholder:!!e}};var y7=t=>class extends t{static get properties(){return{size:{type:Number,notify:!0,sync:!0},_flatSize:{type:Number,sync:!0},pageSize:{type:Number,value:50,observer:"_pageSizeChanged",sync:!0},dataProvider:{type:Object,notify:!0,observer:"_dataProviderChanged",sync:!0},loading:{type:Boolean,notify:!0,readOnly:!0,reflectToAttribute:!0},_hasData:{type:Boolean,value:!1,sync:!0},itemHasChildrenPath:{type:String,value:"children",observer:"__itemHasChildrenPathChanged",sync:!0},itemIdPath:{type:String,value:null,sync:!0},expandedItems:{type:Object,notify:!0,value:()=>[],sync:!0},__expandedKeys:{type:Object,computed:"__computeExpandedKeys(itemIdPath, expandedItems)"}}}static get observers(){return["_sizeChanged(size)","_expandedItemsChanged(expandedItems)"]}constructor(){super(),this._dataProviderController=new M5(this,{size:this.size||0,pageSize:this.pageSize,getItemId:this.getItemId.bind(this),isExpanded:this._isExpanded.bind(this),dataProvider:this.dataProvider?this.dataProvider.bind(this):null,dataProviderParams:()=>({sortOrders:this._mapSorters(),filters:this._mapFilters()})}),this._dataProviderController.addEventListener("page-requested",this._onDataProviderPageRequested.bind(this)),this._dataProviderController.addEventListener("page-received",this._onDataProviderPageReceived.bind(this)),this._dataProviderController.addEventListener("page-loaded",this._onDataProviderPageLoaded.bind(this))}_sizeChanged(C){this._dataProviderController.rootCache.size=C,this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize}__itemHasChildrenPathChanged(C,H){!H&&C==="children"||this.requestContentUpdate()}__getRowLevel(C){let{level:H}=this._dataProviderController.getFlatIndexContext(C.index);return H}__getRowItem(C){let{item:H}=this._dataProviderController.getFlatIndexContext(C.index);return H}__ensureRowItem(C){this._dataProviderController.ensureFlatIndexLoaded(C.index)}__ensureRowHierarchy(C){this._dataProviderController.ensureFlatIndexHierarchy(C.index)}getItemId(C){return this.itemIdPath?f1(this.itemIdPath,C):C}_isExpanded(C){return this.__expandedKeys&&this.__expandedKeys.has(this.getItemId(C))}_hasChildren(C){return this.itemHasChildrenPath&&C&&!!f1(this.itemHasChildrenPath,C)}_expandedItemsChanged(){this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize,this.__updateVisibleRows()}__computeExpandedKeys(C,H){let V=H||[],r=new Set;return V.forEach(L=>{r.add(this.getItemId(L))}),r}expandItem(C){this._isExpanded(C)||(this.expandedItems=[...this.expandedItems,C])}collapseItem(C){this._isExpanded(C)&&(this.expandedItems=this.expandedItems.filter(H=>!this._itemsEqual(H,C)))}_onDataProviderPageRequested(){this._setLoading(!0)}_onDataProviderPageReceived(){this._flatSize!==this._dataProviderController.flatSize&&(this._shouldLoadAllRenderedRowsAfterPageLoad=!0,this._flatSize=this._dataProviderController.flatSize),this._getRenderedRows().forEach(C=>this.__ensureRowHierarchy(C)),this._hasData=!0}_onDataProviderPageLoaded(){this._debouncerApplyCachedData=h.debounce(this._debouncerApplyCachedData,P.after(0),()=>{this._setLoading(!1);let C=this._shouldLoadAllRenderedRowsAfterPageLoad;this._shouldLoadAllRenderedRowsAfterPageLoad=!1,this._getRenderedRows().forEach(H=>{this.__updateRow(H),C&&this.__ensureRowItem(H)}),this.__scrollToPendingIndexes(),this.__dispatchPendingBodyCellFocus()}),this._dataProviderController.isLoading()||this._debouncerApplyCachedData.flush()}__debounceClearCache(){this.__clearCacheDebouncer=h.debounce(this.__clearCacheDebouncer,y,()=>this.clearCache())}clearCache(){this._dataProviderController.clearCache(),this._dataProviderController.rootCache.size=this.size||0,this._dataProviderController.recalculateFlatSize(),this._hasData=!1,this.__updateVisibleRows(),(!this.__virtualizer||!this.__virtualizer.size)&&this._dataProviderController.loadFirstPage()}_pageSizeChanged(C,H){this._dataProviderController.setPageSize(C),H!==void 0&&C!==H&&this.clearCache()}_checkSize(){this.size===void 0&&this._flatSize===0&&console.warn("The <vaadin-grid> needs the total number of items in order to display rows, which you can specify either by setting the `size` property, or by providing it to the second argument of the `dataProvider` function `callback` call.")}_dataProviderChanged(C,H){this._dataProviderController.setDataProvider(C?C.bind(this):null),H!==void 0&&this.clearCache(),this._ensureFirstPageLoaded(),this._debouncerCheckSize=h.debounce(this._debouncerCheckSize,P.after(2e3),this._checkSize.bind(this))}_ensureFirstPageLoaded(){this._hasData||this._dataProviderController.loadFirstPage()}_itemsEqual(C,H){return this.getItemId(C)===this.getItemId(H)}scrollToIndex(...C){if(!this.__virtualizer||!this.clientHeight||!this._columnTree){this.__pendingScrollToIndexes=C;return}let H;for(;H!==(H=this._dataProviderController.getFlatIndexByPath(C));)this._scrollToFlatIndex(H);this._dataProviderController.isLoading()&&(this.__pendingScrollToIndexes=C)}__scrollToPendingIndexes(){if(this.__pendingScrollToIndexes&&this.$.items.children.length){let C=this.__pendingScrollToIndexes;delete this.__pendingScrollToIndexes,this.scrollToIndex(...C)}}};var l2={BETWEEN:"between",ON_TOP:"on-top",ON_TOP_OR_BETWEEN:"on-top-or-between",ON_GRID:"on-grid"},l1={ON_TOP:"on-top",ABOVE:"above",BELOW:"below",EMPTY:"empty"},O7=t=>class extends t{static get properties(){return{dropMode:{type:String,sync:!0},rowsDraggable:{type:Boolean,sync:!0},dragFilter:{type:Function,sync:!0},dropFilter:{type:Function,sync:!0},__dndAutoScrollThreshold:{value:50},__draggedItems:{value:()=>[]}}}static get observers(){return["_dragDropAccessChanged(rowsDraggable, dropMode, dragFilter, dropFilter, loading)"]}constructor(){super(),this.__onDocumentDragStart=this.__onDocumentDragStart.bind(this)}ready(){super.ready(),this.$.table.addEventListener("dragstart",this._onDragStart.bind(this)),this.$.table.addEventListener("dragend",this._onDragEnd.bind(this)),this.$.table.addEventListener("dragover",this._onDragOver.bind(this)),this.$.table.addEventListener("dragleave",this._onDragLeave.bind(this)),this.$.table.addEventListener("drop",this._onDrop.bind(this)),this.$.table.addEventListener("dragenter",C=>{this.dropMode&&(C.preventDefault(),C.stopPropagation())})}connectedCallback(){super.connectedCallback(),document.addEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}_onDragStart(C){if(this.rowsDraggable){let H=C.target;if(H.localName==="vaadin-grid-cell-content"&&(H=H.assignedSlot.parentNode.parentNode),H.parentNode!==this.$.items)return;if(C.stopPropagation(),this.toggleAttribute("dragging-rows",!0),this._safari){let i=H.style.transform;H.style.top=/translateY\((.*)\)/u.exec(i)[1],H.style.transform="none",requestAnimationFrame(()=>{H.style.top="",H.style.transform=i})}let V=H.getBoundingClientRect();C.dataTransfer.setDragImage(H,C.clientX-V.left,C.clientY-V.top);let r=[H];this._isSelected(H._item)&&(r=this.__getViewportRows().filter(i=>this._isSelected(i._item)).filter(i=>!this.dragFilter||this.dragFilter(this.__getRowModel(i)))),this.__draggedItems=r.map(i=>i._item),C.dataTransfer.setData("text",this.__formatDefaultTransferData(r)),d1(H,{dragstart:r.length>1?`${r.length}`:""}),this.style.setProperty("--_grid-drag-start-x",`${C.clientX-V.left+20}px`),this.style.setProperty("--_grid-drag-start-y",`${C.clientY-V.top+10}px`),requestAnimationFrame(()=>{d1(H,{dragstart:!1}),this.style.setProperty("--_grid-drag-start-x",""),this.style.setProperty("--_grid-drag-start-y",""),this.requestContentUpdate()});let L=new CustomEvent("grid-dragstart",{detail:{draggedItems:[...this.__draggedItems],setDragData:(i,o)=>C.dataTransfer.setData(i,o),setDraggedItemsCount:i=>H.setAttribute("dragstart",i)}});L.originalEvent=C,this.dispatchEvent(L)}}_onDragEnd(C){this.toggleAttribute("dragging-rows",!1),C.stopPropagation();let H=new CustomEvent("grid-dragend");H.originalEvent=C,this.dispatchEvent(H),this.__draggedItems=[],this.requestContentUpdate()}_onDragLeave(C){this.dropMode&&(C.stopPropagation(),this._clearDragStyles())}_onDragOver(C){if(this.dropMode){if(this._dropLocation=void 0,this._dragOverItem=void 0,this.__dndAutoScroll(C.clientY)){this._clearDragStyles();return}let H=C.composedPath().find(V=>V.localName==="tr");if(this.__updateRowScrollPositionProperty(H),!this._flatSize||this.dropMode===l2.ON_GRID)this._dropLocation=l1.EMPTY;else if(!H||H.parentNode!==this.$.items){if(H)return;if(this.dropMode===l2.BETWEEN||this.dropMode===l2.ON_TOP_OR_BETWEEN)H=Array.from(this.$.items.children).filter(V=>!V.hidden).pop(),this._dropLocation=l1.BELOW;else return}else{let V=H.getBoundingClientRect();if(this._dropLocation=l1.ON_TOP,this.dropMode===l2.BETWEEN){let r=C.clientY-V.top<V.bottom-C.clientY;this._dropLocation=r?l1.ABOVE:l1.BELOW}else this.dropMode===l2.ON_TOP_OR_BETWEEN&&(C.clientY-V.top<V.height/3?this._dropLocation=l1.ABOVE:C.clientY-V.top>V.height/3*2&&(this._dropLocation=l1.BELOW))}if(H?.hasAttribute("drop-disabled")){this._dropLocation=void 0;return}C.stopPropagation(),C.preventDefault(),this._dropLocation===l1.EMPTY?this.toggleAttribute("dragover",!0):H?(this._dragOverItem=H._item,H.getAttribute("dragover")!==this._dropLocation&&v3(H,{dragover:this._dropLocation})):this._clearDragStyles()}}__onDocumentDragStart(C){if(C.target.contains(this)){let H=[C.target,this.$.items,this.$.scroller],V=H.map(r=>r.style.cssText);this.$.table.scrollHeight>2e4&&(this.$.scroller.style.display="none"),o2&&(C.target.style.willChange="transform"),U1&&(this.$.items.style.flexShrink=1),requestAnimationFrame(()=>{H.forEach((r,L)=>{r.style.cssText=V[L]})})}}__dndAutoScroll(C){if(this.__dndAutoScrolling)return!0;let H=this.$.header.getBoundingClientRect().bottom,V=this.$.footer.getBoundingClientRect().top,r=H-C+this.__dndAutoScrollThreshold,L=C-V+this.__dndAutoScrollThreshold,i=0;if(L>0?i=L*2:r>0&&(i=-r*2),i){let o=this.$.table.scrollTop;if(this.$.table.scrollTop+=i,o!==this.$.table.scrollTop)return this.__dndAutoScrolling=!0,setTimeout(()=>{this.__dndAutoScrolling=!1},20),!0}}__getViewportRows(){let C=this.$.header.getBoundingClientRect().bottom,H=this.$.footer.getBoundingClientRect().top;return Array.from(this.$.items.children).filter(V=>{let r=V.getBoundingClientRect();return r.bottom>C&&r.top<H})}_clearDragStyles(){this.removeAttribute("dragover"),B(this.$.items,C=>{v3(C,{dragover:null})})}__updateDragSourceParts(C,H){d1(C,{"drag-source":this.__draggedItems.includes(H.item)})}_onDrop(C){if(this.dropMode&&this._dropLocation){C.stopPropagation(),C.preventDefault();let H=C.dataTransfer.types&&Array.from(C.dataTransfer.types).map(r=>({type:r,data:C.dataTransfer.getData(r)}));this._clearDragStyles();let V=new CustomEvent("grid-drop",{bubbles:C.bubbles,cancelable:C.cancelable,detail:{dropTargetItem:this._dragOverItem,dropLocation:this._dropLocation,dragData:H}});V.originalEvent=C,this.dispatchEvent(V)}}__formatDefaultTransferData(C){return C.map(H=>$(H).filter(V=>!V.hidden).map(V=>V._content.textContent.trim()).filter(V=>V).join("	")).join(`
`)}_dragDropAccessChanged(){this.filterDragAndDrop()}filterDragAndDrop(){B(this.$.items,C=>{C.hidden||this._filterDragAndDrop(C,this.__getRowModel(C))})}_filterDragAndDrop(C,H){let V=this.loading||C.hasAttribute("loading"),r=!this.rowsDraggable||V||this.dragFilter&&!this.dragFilter(H),L=!this.dropMode||V||this.dropFilter&&!this.dropFilter(H),i=o2?"draggable-source":"draggable";L1(C,o=>{r?o._content.removeAttribute(i):o._content.setAttribute(i,!0)}),d1(C,{"drag-disabled":!!r,"drop-disabled":!!L})}};function w7(t,e){if(!t||!e||t.length!==e.length)return!1;for(let C=0,H=t.length;C<H;C++)if(t[C]instanceof Array&&e[C]instanceof Array){if(!w7(t[C],e[C]))return!1}else if(t[C]!==e[C])return!1;return!0}var k7=t=>class extends t{static get properties(){return{_columnTree:{type:Object,sync:!0}}}ready(){super.ready(),this._addNodeObserver()}_hasColumnGroups(C){return C.some(H=>H.localName==="vaadin-grid-column-group")}_getChildColumns(C){return j1.getColumns(C)}_flattenColumnGroups(C){return C.map(H=>H.localName==="vaadin-grid-column-group"?this._getChildColumns(H):[H]).reduce((H,V)=>H.concat(V),[])}_getColumnTree(){let C=j1.getColumns(this),H=[C],V=C;for(;this._hasColumnGroups(V);)V=this._flattenColumnGroups(V),H.push(V);return H}_debounceUpdateColumnTree(){this.__updateColumnTreeDebouncer=h.debounce(this.__updateColumnTreeDebouncer,y,()=>this._updateColumnTree())}_updateColumnTree(){let C=this._getColumnTree();w7(C,this._columnTree)||(this._columnTree=C)}_addNodeObserver(){this._observer=new j1(this,(C,H)=>{let V=H.flatMap(L=>L._allCells),r=L=>V.filter(i=>i?._content.contains(L)).length;this.__removeSorters(this._sorters.filter(r)),this.__removeFilters(this._filters.filter(r)),this._debounceUpdateColumnTree(),this._debouncerCheckImports=h.debounce(this._debouncerCheckImports,P.after(2e3),this._checkImports.bind(this)),this._ensureFirstPageLoaded()})}_checkImports(){["vaadin-grid-column-group","vaadin-grid-filter","vaadin-grid-filter-column","vaadin-grid-tree-toggle","vaadin-grid-selection-column","vaadin-grid-sort-column","vaadin-grid-sorter"].forEach(C=>{this.querySelector(C)&&!customElements.get(C)&&console.warn(`Make sure you have imported the required module for <${C}> element.`)})}_updateFirstAndLastColumn(){Array.from(this.shadowRoot.querySelectorAll("tr")).forEach(C=>this._updateFirstAndLastColumnForRow(C))}_updateFirstAndLastColumnForRow(C){$(C).forEach((H,V,r)=>{i1(H,"first-column",V===0),i1(H,"last-column",V===r.length-1)})}_isColumnElement(C){return C.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(C.localName)}};var T7=t=>class extends t{getEventContext(C){let H={},{cell:V}=this._getGridEventLocation(C);return V&&(H.section=["body","header","footer","details"].find(r=>V.part.contains(`${r}-cell`)),V._column&&(H.column=V._column),(H.section==="body"||H.section==="details")&&Object.assign(H,this.__getRowModel(V.__parentRow))),H}};var P7=t=>class extends t{static get properties(){return{_filters:{type:Array,value:()=>[]}}}constructor(){super(),this._filterChanged=this._filterChanged.bind(this),this.addEventListener("filter-changed",this._filterChanged)}_filterChanged(C){C.stopPropagation(),this.__addFilter(C.target),this.__applyFilters()}__removeFilters(C){C.length!==0&&(this._filters=this._filters.filter(H=>C.indexOf(H)<0),this.__applyFilters())}__addFilter(C){this._filters.indexOf(C)===-1&&this._filters.push(C)}__applyFilters(){this.dataProvider&&this.isAttached&&this.clearCache()}_mapFilters(){return this._filters.map(C=>({path:C.path,value:C.value}))}};function n5(t){return t instanceof HTMLTableRowElement}function s5(t){return t instanceof HTMLTableCellElement}function _1(t){return t.matches('[part~="details-cell"]')}var R7=t=>class extends t{static get properties(){return{_headerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_itemsFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_footerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_navigatingIsHidden:Boolean,_focusedItemIndex:{type:Number,value:0},_focusedColumnOrder:Number,_focusedCell:{type:Object,observer:"_focusedCellChanged",sync:!0},interacting:{type:Boolean,value:!1,reflectToAttribute:!0,readOnly:!0,observer:"_interactingChanged"}}}get __rowFocusMode(){return[this._headerFocusable,this._itemsFocusable,this._footerFocusable].some(n5)}set __rowFocusMode(C){["_itemsFocusable","_footerFocusable","_headerFocusable"].forEach(H=>{let V=this[H];if(C){let r=V?.parentElement;s5(V)?this[H]=r:s5(r)&&(this[H]=r.parentElement)}else if(!C&&n5(V)){let r=V.firstElementChild;this[H]=r._focusButton||r}})}get _visibleItemsCount(){return this._lastVisibleIndex-this._firstVisibleIndex-1}ready(){super.ready(),!(this._ios||this._android)&&(this.addEventListener("keydown",this._onKeyDown),this.addEventListener("keyup",this._onKeyUp),this.addEventListener("focusin",this._onFocusIn),this.addEventListener("focusout",this._onFocusOut),this.$.table.addEventListener("focusin",this._onContentFocusIn.bind(this)),this.addEventListener("mousedown",()=>{this.toggleAttribute("navigating",!1),this._isMousedown=!0,this._focusedColumnOrder=void 0}),this.addEventListener("mouseup",()=>{this._isMousedown=!1}))}_focusableChanged(C,H){H&&H.setAttribute("tabindex","-1"),C&&this._updateGridSectionFocusTarget(C)}_focusedCellChanged(C,H){H&&_(H,"focused-cell",!1),C&&_(C,"focused-cell",!0)}_interactingChanged(){this._updateGridSectionFocusTarget(this._headerFocusable),this._updateGridSectionFocusTarget(this._itemsFocusable),this._updateGridSectionFocusTarget(this._footerFocusable)}__updateItemsFocusable(){if(!this._itemsFocusable)return;let C=this.shadowRoot.activeElement===this._itemsFocusable;this._getRenderedRows().forEach(H=>{if(H.index===this._focusedItemIndex)if(this.__rowFocusMode)this._itemsFocusable=H;else{let V=this._itemsFocusable.parentElement,r=this._itemsFocusable;if(V){s5(V)&&(r=V,V=V.parentElement);let L=[...V.children].indexOf(r);this._itemsFocusable=this.__getFocusable(H,H.children[L])}}}),C&&this._itemsFocusable.focus()}_onKeyDown(C){let H=C.key,V;switch(H){case"ArrowUp":case"ArrowDown":case"ArrowLeft":case"ArrowRight":case"PageUp":case"PageDown":case"Home":case"End":V="Navigation";break;case"Enter":case"Escape":case"F2":V="Interaction";break;case"Tab":V="Tab";break;case" ":V="Space";break;default:break}this._detectInteracting(C),this.interacting&&V!=="Interaction"&&(V=void 0),V&&this[`_on${V}KeyDown`](C,H)}__ensureFlatIndexInViewport(C){let H=[...this.$.items.children].find(V=>V.index===C);H?this.__scrollIntoViewport(H):this._scrollToFlatIndex(C)}__isRowExpandable(C){return this._hasChildren(C._item)&&!this._isExpanded(C._item)}__isRowCollapsible(C){return this._isExpanded(C._item)}_onNavigationKeyDown(C,H){C.preventDefault();let V=this.__isRTL,r=C.composedPath().find(n5),L=C.composedPath().find(s5),i=0,o=0;switch(H){case"ArrowRight":i=V?-1:1;break;case"ArrowLeft":i=V?1:-1;break;case"Home":this.__rowFocusMode||C.ctrlKey?o=-1/0:i=-1/0;break;case"End":this.__rowFocusMode||C.ctrlKey?o=1/0:i=1/0;break;case"ArrowDown":o=1;break;case"ArrowUp":o=-1;break;case"PageDown":if(this.$.items.contains(r)){let s=this.__getIndexInGroup(r,this._focusedItemIndex);this._scrollToFlatIndex(s)}o=this._visibleItemsCount;break;case"PageUp":o=-this._visibleItemsCount;break;default:break}if(this.__rowFocusMode&&!r||!this.__rowFocusMode&&!L)return;let a=V?"ArrowLeft":"ArrowRight",M=V?"ArrowRight":"ArrowLeft";if(H===a){if(this.__rowFocusMode){if(this.__isRowExpandable(r)){this.expandItem(r._item);return}this.__rowFocusMode=!1,this._onCellNavigation(r.firstElementChild,0,0);return}}else if(H===M){if(this.__rowFocusMode){if(this.__isRowCollapsible(r)){this.collapseItem(r._item);return}}else if(L===r.firstElementChild||_1(L)){this.__rowFocusMode=!0,this._onRowNavigation(r,0);return}}this.__rowFocusMode?this._onRowNavigation(r,o):this._onCellNavigation(L,i,o)}_onRowNavigation(C,H){let{dstRow:V}=this.__navigateRows(H,C);V&&V.focus()}__getIndexInGroup(C,H){let V=C.parentNode;return V===this.$.items?H??C.index:[...V.children].indexOf(C)}__navigateRows(C,H,V){let r=this.__getIndexInGroup(H,this._focusedItemIndex),L=H.parentNode,i=(L===this.$.items?this._flatSize:L.children.length)-1,o=Math.max(0,Math.min(r+C,i));if(L!==this.$.items){if(o>r)for(;o<i&&L.children[o].hidden;)o+=1;else if(o<r)for(;o>0&&L.children[o].hidden;)o-=1;return this.toggleAttribute("navigating",!0),{dstRow:L.children[o]}}let a=!1;if(V){let M=_1(V);if(L===this.$.items){let s=H._item,{item:d}=this._dataProviderController.getFlatIndexContext(o);M?a=C===0:a=C===1&&this._isDetailsOpened(s)||C===-1&&o!==r&&this._isDetailsOpened(d),a!==M&&(C===1&&a||C===-1&&!a)&&(o=r)}}return this.__ensureFlatIndexInViewport(o),this._focusedItemIndex=o,this.toggleAttribute("navigating",!0),{dstRow:[...L.children].find(M=>!M.hidden&&M.index===o),dstIsRowDetails:a}}_onCellNavigation(C,H,V){let r=C.parentNode,{dstRow:L,dstIsRowDetails:i}=this.__navigateRows(V,r,C);if(!L)return;let o=_1(C),a=r.parentNode;if(this._focusedColumnOrder===void 0&&(o?this._focusedColumnOrder=0:this._focusedColumnOrder=C._column._order),i)[...L.children].find(_1).focus();else{let M=this.__getIndexInGroup(L,this._focusedItemIndex),s=this._getColumns(a,M).filter(w=>!w.hidden),d=s.map(w=>w._order).sort((w,z)=>w-z),u=d.length-1,b=d.indexOf(d.slice(0).sort((w,z)=>Math.abs(w-this._focusedColumnOrder)-Math.abs(z-this._focusedColumnOrder))[0]),v=V===0&&o?b:Math.max(0,Math.min(b+H,u));v!==b&&(this._focusedColumnOrder=void 0);let Q=s.find(w=>w._order===d[v]),N;if(this.$.items.contains(C)){let w=[...this.$.sizer.children].find(z=>z._column===Q);this._lazyColumns&&(this.__isColumnInViewport(w._column)||w.scrollIntoView(),this.__updateColumnsBodyContentHidden(),this.__updateHorizontalScrollPosition()),N=[...L.children].find(z=>z._column===w._column),this._scrollHorizontallyToCell(N)}else N=[...L.children].find(w=>w._column.contains(Q)),this._scrollHorizontallyToCell(N);N.focus({preventScroll:!0})}}_onInteractionKeyDown(C,H){let V=C.composedPath()[0],r=V.localName==="input"&&!/^(button|checkbox|color|file|image|radio|range|reset|submit)$/iu.test(V.type),L;switch(H){case"Enter":L=this.interacting?!r:!0;break;case"Escape":L=!1;break;case"F2":L=!this.interacting;break;default:break}let{cell:i}=this._getGridEventLocation(C);if(this.interacting!==L&&i!==null)if(L){let o=i._content.querySelector("[focus-target]")||[...i._content.querySelectorAll("*")].find(a=>this._isFocusable(a));o&&(C.preventDefault(),o.focus(),this._setInteracting(!0),this.toggleAttribute("navigating",!1))}else C.preventDefault(),this._focusedColumnOrder=void 0,i.focus(),this._setInteracting(!1),this.toggleAttribute("navigating",!0);H==="Escape"&&this._hideTooltip(!0)}_predictFocusStepTarget(C,H){let V=[this.$.table,this._headerFocusable,this.__emptyState?this.$.emptystatecell:this._itemsFocusable,this._footerFocusable,this.$.focusexit],r=V.indexOf(C);for(r+=H;r>=0&&r<=V.length-1;){let i=V[r];if(i&&!this.__rowFocusMode&&(i=V[r].parentNode),!i||i.hidden)r+=H;else break}let L=V[r];if(L&&!this.__isHorizontallyInViewport(L)){let i=this._getColumnsInOrder().find(o=>this.__isColumnInViewport(o));if(i)if(L===this._headerFocusable)L=i._headerCell;else if(L===this._itemsFocusable){let o=L._column._cells.indexOf(L);L=i._cells[o]}else L===this._footerFocusable&&(L=i._footerCell)}return L}_onTabKeyDown(C){let H=this._predictFocusStepTarget(C.composedPath()[0],C.shiftKey?-1:1);H&&(C.stopPropagation(),H===this._itemsFocusable&&(this.__ensureFlatIndexInViewport(this._focusedItemIndex),this.__updateItemsFocusable(),H=this._itemsFocusable),H.focus(),H!==this.$.table&&H!==this.$.focusexit&&C.preventDefault(),this.toggleAttribute("navigating",!0))}_onSpaceKeyDown(C){C.preventDefault();let H=C.composedPath()[0],V=n5(H);(V||!H._content||!H._content.firstElementChild)&&this.dispatchEvent(new CustomEvent(V?"row-activate":"cell-activate",{detail:{model:this.__getRowModel(V?H:H.parentElement)}}))}_onKeyUp(C){if(!/^( |SpaceBar)$/u.test(C.key)||this.interacting)return;C.preventDefault();let H=C.composedPath()[0],V=H._content&&H._content.firstElementChild||H,r=this.hasAttribute("navigating"),L=new MouseEvent("click",{shiftKey:C.shiftKey,bubbles:!0,composed:!0,cancelable:!0});L.skipCellActivate=V===H,V.dispatchEvent(L),this.toggleAttribute("navigating",r)}_onFocusIn(C){this._isMousedown||this.toggleAttribute("navigating",!0);let H=C.composedPath()[0];H===this.$.table||H===this.$.focusexit?(this._isMousedown||this._predictFocusStepTarget(H,H===this.$.table?1:-1).focus(),this._setInteracting(!1)):this._detectInteracting(C)}_onFocusOut(C){this.toggleAttribute("navigating",!1),this._detectInteracting(C),this._hideTooltip(),this._focusedCell=null}_onContentFocusIn(C){let{section:H,cell:V,row:r}=this._getGridEventLocation(C);if(!(!V&&!this.__rowFocusMode)&&(this._detectInteracting(C),H&&(V||r)))if(this._activeRowGroup=H,H===this.$.header?this._headerFocusable=this.__getFocusable(r,V):H===this.$.items?(this._itemsFocusable=this.__getFocusable(r,V),this._focusedItemIndex=r.index):H===this.$.footer&&(this._footerFocusable=this.__getFocusable(r,V)),V){let L=this.getEventContext(C);this.__pendingBodyCellFocus=this.loading&&L.section==="body",!this.__pendingBodyCellFocus&&V!==this.$.emptystatecell&&V.dispatchEvent(new CustomEvent("cell-focus",{bubbles:!0,composed:!0,detail:{context:L}})),this._focusedCell=V._focusButton||V,X()&&C.target===V&&this._showTooltip(C)}else this._focusedCell=null}__dispatchPendingBodyCellFocus(){this.__pendingBodyCellFocus&&this.shadowRoot.activeElement===this._itemsFocusable&&this._itemsFocusable.dispatchEvent(new Event("focusin",{bubbles:!0,composed:!0}))}__getFocusable(C,H){return this.__rowFocusMode?C:H._focusButton||H}_detectInteracting(C){let H=C.composedPath().some(V=>V.localName==="slot"&&this.shadowRoot.contains(V));this._setInteracting(H),this.__updateHorizontalScrollPosition()}_updateGridSectionFocusTarget(C){if(!C)return;let H=this._getGridSectionFromFocusTarget(C),V=this.interacting&&H===this._activeRowGroup;C.tabIndex=V?-1:0}_preventScrollerRotatingCellFocus(){this._activeRowGroup===this.$.items&&(this.__preventScrollerRotatingCellFocusDebouncer=h.debounce(this.__preventScrollerRotatingCellFocusDebouncer,G,()=>{let C=this._activeRowGroup===this.$.items;this._getRenderedRows().some(V=>V.index===this._focusedItemIndex)?(this.__updateItemsFocusable(),C&&!this.__rowFocusMode&&(this._focusedCell=this._itemsFocusable),this._navigatingIsHidden&&(this.toggleAttribute("navigating",!0),this._navigatingIsHidden=!1)):C&&(this._focusedCell=null,this.hasAttribute("navigating")&&(this._navigatingIsHidden=!0,this.toggleAttribute("navigating",!1)))}))}_getColumns(C,H){let V=this._columnTree.length-1;return C===this.$.header?V=H:C===this.$.footer&&(V=this._columnTree.length-1-H),this._columnTree[V]}__isValidFocusable(C){return this.$.table.contains(C)&&C.offsetHeight}_resetKeyboardNavigation(){if(!this.$&&this.performUpdate&&this.performUpdate(),["header","footer"].forEach(C=>{if(!this.__isValidFocusable(this[`_${C}Focusable`])){let H=[...this.$[C].children].find(r=>r.offsetHeight),V=H?[...H.children].find(r=>!r.hidden):null;H&&V&&(this[`_${C}Focusable`]=this.__getFocusable(H,V))}}),!this.__isValidFocusable(this._itemsFocusable)&&this.$.items.firstElementChild){let C=this.__getFirstVisibleItem(),H=C?[...C.children].find(V=>!V.hidden):null;H&&C&&(this._focusedColumnOrder=void 0,this._itemsFocusable=this.__getFocusable(C,H))}else this.__updateItemsFocusable()}_scrollHorizontallyToCell(C){if(C.hasAttribute("frozen")||C.hasAttribute("frozen-to-end")||_1(C))return;let H=C.getBoundingClientRect(),V=C.parentNode,r=Array.from(V.children).indexOf(C),L=this.$.table.getBoundingClientRect(),i=this.$.table.clientWidth-this.$.table.offsetWidth,o=L.left-(this.__isRTL?i:0),a=L.right+(this.__isRTL?0:i);for(let M=r-1;M>=0;M--){let s=V.children[M];if(!(s.hasAttribute("hidden")||_1(s))&&(s.hasAttribute("frozen")||s.hasAttribute("frozen-to-end"))){o=s.getBoundingClientRect().right;break}}for(let M=r+1;M<V.children.length;M++){let s=V.children[M];if(!(s.hasAttribute("hidden")||_1(s))&&(s.hasAttribute("frozen")||s.hasAttribute("frozen-to-end"))){a=s.getBoundingClientRect().left;break}}H.left<o&&(this.$.table.scrollLeft+=H.left-o),H.right>a&&(this.$.table.scrollLeft+=H.right-a)}_getGridEventLocation(C){let H=C.__composedPath||C.composedPath(),V=H.indexOf(this.$.table),r=V>=1?H[V-1]:null,L=V>=2?H[V-2]:null,i=V>=3?H[V-3]:null;return{section:r,row:L,cell:i}}_getGridSectionFromFocusTarget(C){return C===this._headerFocusable?this.$.header:C===this._itemsFocusable?this.$.items:C===this._footerFocusable?this.$.footer:null}};var E7=t=>class extends t{static get properties(){return{__hostVisible:{type:Boolean,value:!1},__tableRect:Object,__headerRect:Object,__itemsRect:Object,__footerRect:Object}}ready(){super.ready();let e=new ResizeObserver(C=>{C.findLast(({target:o})=>o===this)&&(this.__hostVisible=this.checkVisibility());let V=C.findLast(({target:o})=>o===this.$.table);V&&(this.__tableRect=V.contentRect);let r=C.findLast(({target:o})=>o===this.$.header);r&&(this.__headerRect=r.contentRect);let L=C.findLast(({target:o})=>o===this.$.items);L&&(this.__itemsRect=L.contentRect);let i=C.findLast(({target:o})=>o===this.$.footer);i&&(this.__footerRect=i.contentRect)});e.observe(this),e.observe(this.$.table),e.observe(this.$.header),e.observe(this.$.items),e.observe(this.$.footer)}};var B7=t=>class extends t{static get properties(){return{detailsOpenedItems:{type:Array,value:()=>[],sync:!0},rowDetailsRenderer:{type:Function,sync:!0},_detailsCells:{type:Array},__detailsOpenedKeys:{type:Object,computed:"__computeDetailsOpenedKeys(itemIdPath, detailsOpenedItems)"}}}static get observers(){return["_detailsOpenedItemsChanged(detailsOpenedItems, rowDetailsRenderer)","_rowDetailsRendererChanged(rowDetailsRenderer)"]}ready(){super.ready(),this._detailsCellResizeObserver=new ResizeObserver(C=>{C.forEach(({target:H})=>{this._updateDetailsCellHeight(H.parentElement)})})}_rowDetailsRendererChanged(C){C&&this._columnTree&&this._getRenderedRows().forEach(H=>{if(!H.querySelector("[part~=details-cell]")){this.__initRow(H,this._columnTree[this._columnTree.length-1]),this.__updateRow(H);return}H.hasAttribute("details-opened")&&this.__updateRow(H)})}_detailsOpenedItemsChanged(C,H){this._getRenderedRows().forEach(V=>{V.hasAttribute("details-opened")!==!!(H&&this._isDetailsOpened(V._item))&&this.__updateRow(V)})}_configureDetailsCell(C){_(C,"cell",!0),_(C,"details-cell",!0),C.toggleAttribute("frozen",!0),this._detailsCellResizeObserver.observe(C)}_toggleDetailsCell(C,H){let V=C.querySelector('[part~="details-cell"]');V&&(V.hidden=!H,!V.hidden&&this.rowDetailsRenderer&&(V._renderer=this.rowDetailsRenderer))}_updateDetailsCellHeight(C){let H=C.querySelector('[part~="details-cell"]');H&&(this.__updateDetailsRowPadding(C,H),requestAnimationFrame(()=>this.__updateDetailsRowPadding(C,H)))}__updateDetailsRowPadding(C,H){H.hidden?C.style.removeProperty("padding-bottom"):C.style.setProperty("padding-bottom",`${H.offsetHeight}px`)}_updateDetailsCellHeights(){this._getRenderedRows().forEach(C=>{this._updateDetailsCellHeight(C)})}_isDetailsOpened(C){return this.__detailsOpenedKeys&&this.__detailsOpenedKeys.has(this.getItemId(C))}__computeDetailsOpenedKeys(C,H){let V=H||[],r=new Set;return V.forEach(L=>{r.add(this.getItemId(L))}),r}openItemDetails(C){this._isDetailsOpened(C)||(this.detailsOpenedItems=[...this.detailsOpenedItems,C])}closeItemDetails(C){this._isDetailsOpened(C)&&(this.detailsOpenedItems=this.detailsOpenedItems.filter(H=>!this._itemsEqual(H,C)))}};function d5(t,e){let{scrollLeft:C}=t;return e!=="rtl"?C:t.scrollWidth-t.clientWidth+C}function F7(t,e,C){e!=="rtl"?t.scrollLeft=C:t.scrollLeft=t.clientWidth-t.scrollWidth+C}var l5=class{constructor(e,C){this.host=e,this.scrollTarget=C||e,this.__boundOnScroll=this.__onScroll.bind(this)}hostConnected(){this.initialized||(this.initialized=!0,this.observe())}observe(){let{host:e}=this;this.__resizeObserver=new ResizeObserver(()=>this.__onResize()),this.__resizeObserver.observe(e),[...e.children].forEach(C=>{this.__resizeObserver.observe(C)}),this.__childObserver=new MutationObserver(C=>{C.forEach(({addedNodes:H,removedNodes:V})=>{H.forEach(r=>{r.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.observe(r)}),V.forEach(r=>{r.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.unobserve(r)}),H.length===0&&V.length>0&&this.__updateState({sync:!0})})}),this.__childObserver.observe(e,{childList:!0}),this.scrollTarget.addEventListener("scroll",this.__boundOnScroll)}__onResize(){this.__updateState({sync:!1})}__onScroll(){this.__updateState({sync:!0})}__updateState({sync:e}){cancelAnimationFrame(this.__resizeRaf);let C=this.__readState();e?this.__writeState(C):this.__resizeRaf=requestAnimationFrame(()=>this.__writeState(C))}__readState(){let e=this.scrollTarget,C="";e.scrollTop>0&&(C+=" top"),Math.ceil(e.scrollTop)<Math.ceil(e.scrollHeight-e.clientHeight)&&(C+=" bottom");let H=Math.abs(e.scrollLeft);return H>0&&(C+=" start"),Math.ceil(H)<Math.ceil(e.scrollWidth-e.clientWidth)&&(C+=" end"),{overflow:C.trim()}}__writeState({overflow:e}){e?this.host.setAttribute("overflow",e):this.host.removeAttribute("overflow")}};var I7={SCROLLING:500,UPDATE_CONTENT_VISIBILITY:100},D7=t=>class extends t{static get properties(){return{columnRendering:{type:String,value:"eager",sync:!0},_frozenCells:{type:Array,value:()=>[]},_frozenToEndCells:{type:Array,value:()=>[]}}}static get observers(){return["__columnRenderingChanged(_columnTree, columnRendering)"]}get _scrollLeft(){return this.$.table.scrollLeft}get _scrollTop(){return this.$.table.scrollTop}set _scrollTop(C){this.$.table.scrollTop=C}get _lazyColumns(){return this.columnRendering==="lazy"}ready(){super.ready(),this.scrollTarget=this.$.table,this.$.items.addEventListener("focusin",C=>{let H=C.composedPath(),V=H[H.indexOf(this.$.items)-1];if(V){if(!this._isMousedown){let r=this.$.table.clientHeight,L=this.$.header.clientHeight,i=this.$.footer.clientHeight,o=r-L-i,M=V.clientHeight>o?C.target:V;this.__scrollIntoViewport(M)}this.$.table.contains(C.relatedTarget)||this.$.table.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:V}}))}}),this.$.table.addEventListener("scroll",()=>this._afterScroll()),this.__overflowController=new l5(this,this.$.table),this.addController(this.__overflowController)}_scrollToFlatIndex(C){C=Math.min(this._flatSize-1,Math.max(0,C)),this.__virtualizer.scrollToIndex(C);let H=[...this.$.items.children].find(V=>V.index===C);this.__scrollIntoViewport(H)}scrollToColumn(C){if(!this._columnTree){this.__pendingScrollToColumn=C;return}let H=this._getColumnsInOrder(),V;if(typeof C=="number"){if(V=H[C],!V){console.warn(`Column index ${C} is out of bounds`);return}}else if(V=C,!H.includes(V)){console.warn("Column is not a visible column of this grid");return}V.frozen||V.frozenToEnd||(this._scrollHorizontallyToCell(V._headerCell),this.__updateHorizontalScrollPosition(),this.__updateColumnsBodyContentHidden())}__scrollToPendingColumn(){if(this.__pendingScrollToColumn!==void 0){let C=this.__pendingScrollToColumn;delete this.__pendingScrollToColumn,this.scrollToColumn(C)}}__scrollIntoViewport(C){if(!C)return;let H=C.getBoundingClientRect(),V=getComputedStyle(C),r=H.top+parseInt(V.scrollMarginTop||0),L=H.bottom+parseInt(V.scrollMarginBottom||0),i=this.$.footer.getBoundingClientRect().top,o=this.$.header.getBoundingClientRect().bottom;L>i?this.$.table.scrollTop+=L-i:r<o&&(this.$.table.scrollTop-=o-r)}_scheduleScrolling(){this._scrollingFrame||(this._scrollingFrame=requestAnimationFrame(()=>this.$.scroller.toggleAttribute("scrolling",!0))),this._debounceScrolling=h.debounce(this._debounceScrolling,P.after(I7.SCROLLING),()=>{cancelAnimationFrame(this._scrollingFrame),delete this._scrollingFrame,this.$.scroller.toggleAttribute("scrolling",!1)})}_afterScroll(){this.__updateHorizontalScrollPosition(),this.hasAttribute("reordering")||this._scheduleScrolling(),this.hasAttribute("navigating")||this._hideTooltip(!0),this._debounceColumnContentVisibility=h.debounce(this._debounceColumnContentVisibility,P.after(I7.UPDATE_CONTENT_VISIBILITY),()=>{this._lazyColumns&&this.__cachedScrollLeft!==this._scrollLeft&&(this.__cachedScrollLeft=this._scrollLeft,this.__updateColumnsBodyContentHidden())})}__updateColumnsBodyContentHidden(){if(!this._columnTree||!this._areSizerCellsAssigned())return;this.__scrollToPendingColumn();let C=this._getColumnsInOrder(),H=!1;if(C.forEach(V=>{let r=this._lazyColumns&&!this.__isColumnInViewport(V);V._bodyContentHidden!==r&&(H=!0,V._cells.forEach(L=>{if(L!==V._sizerCell){if(r)L.remove();else if(L.__parentRow){let i=[...L.__parentRow.children].find(o=>C.indexOf(o._column)>C.indexOf(V));L.__parentRow.insertBefore(L,i)}}})),V._bodyContentHidden=r}),H&&this._frozenCellsChanged(),this._lazyColumns){let V=[...C].reverse().find(i=>i.frozen),r=this.__getColumnEnd(V),L=C.find(i=>!i.frozen&&!i._bodyContentHidden);this.__lazyColumnsStart=this.__getColumnStart(L)-r,this.$.items.style.setProperty("--_grid-lazy-columns-start",`${this.__lazyColumnsStart}px`),this._resetKeyboardNavigation()}}__getColumnEnd(C){return C?C._sizerCell.offsetLeft+(this.__isRTL?0:C._sizerCell.offsetWidth):this.__isRTL?this.$.table.clientWidth:0}__getColumnStart(C){return C?C._sizerCell.offsetLeft+(this.__isRTL?C._sizerCell.offsetWidth:0):this.__isRTL?this.$.table.clientWidth:0}__isColumnInViewport(C){return C.frozen||C.frozenToEnd?!0:this.__isHorizontallyInViewport(C._sizerCell)}__isHorizontallyInViewport(C){return C.offsetLeft+C.offsetWidth>=this._scrollLeft&&C.offsetLeft<=this._scrollLeft+this.clientWidth}__columnRenderingChanged(C,H){H==="eager"?this.$.scroller.removeAttribute("column-rendering"):this.$.scroller.setAttribute("column-rendering",H),this.__updateColumnsBodyContentHidden()}_frozenCellsChanged(){this._debouncerCacheElements=h.debounce(this._debouncerCacheElements,y,()=>{Array.from(this.shadowRoot.querySelectorAll('[part~="cell"]')).forEach(C=>{C.style.transform=""}),this._frozenCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen]")),this._frozenToEndCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen-to-end]")),this.__updateHorizontalScrollPosition()}),this._debounceUpdateFrozenColumn()}_debounceUpdateFrozenColumn(){this.__debounceUpdateFrozenColumn=h.debounce(this.__debounceUpdateFrozenColumn,y,()=>this._updateFrozenColumn())}_updateFrozenColumn(){if(!this._columnTree)return;let C=this._columnTree[this._columnTree.length-1].slice(0);C.sort((r,L)=>r._order-L._order);let H,V;for(let r=0;r<C.length;r++){let L=C[r];L._lastFrozen=!1,L._firstFrozenToEnd=!1,V===void 0&&L.frozenToEnd&&!L.hidden&&(V=r),L.frozen&&!L.hidden&&(H=r)}H!==void 0&&(C[H]._lastFrozen=!0),V!==void 0&&(C[V]._firstFrozenToEnd=!0),this.__updateColumnsBodyContentHidden()}__updateHorizontalScrollPosition(){if(!this._columnTree)return;let C=this.$.table.scrollWidth,H=this.$.table.clientWidth,V=Math.max(0,this.$.table.scrollLeft),r=d5(this.$.table,this.getAttribute("dir")),L=`translate(${-V}px, 0)`;this.$.header.style.transform=L,this.$.footer.style.transform=L,this.$.items.style.transform=L;let i=this.__isRTL?r+H-C:V;this.__horizontalScrollPosition=i;let o=`translate(${i}px, 0)`;this._frozenCells.forEach(v=>{v.style.transform=o});let a=this.__isRTL?r:V+H-C,M=`translate(${a}px, 0)`,s=M;if(this._lazyColumns&&this._areSizerCellsAssigned()){let v=this._getColumnsInOrder(),Q=[...v].reverse().find(b1=>!b1.frozenToEnd&&!b1._bodyContentHidden),N=this.__getColumnEnd(Q),w=v.find(b1=>b1.frozenToEnd),z=this.__getColumnStart(w);s=`translate(${a+(z-N)+this.__lazyColumnsStart}px, 0)`}this._frozenToEndCells.forEach(v=>{this.$.items.contains(v)?v.style.transform=s:v.style.transform=M});let d=this.shadowRoot.querySelector("[part~='row']:focus");d&&this.__updateRowScrollPositionProperty(d);let u=this.$.header.querySelector("[part~='last-header-row']");u&&this.__updateRowScrollPositionProperty(u);let b=this.$.footer.querySelector("[part~='first-footer-row']");b&&this.__updateRowScrollPositionProperty(b)}__updateRowScrollPositionProperty(C){if(!(C instanceof HTMLTableRowElement))return;let H=`${this.__horizontalScrollPosition}px`;C.style.getPropertyValue("--_grid-horizontal-scroll-position")!==H&&C.style.setProperty("--_grid-horizontal-scroll-position",H)}_areSizerCellsAssigned(){return this._getColumnsInOrder().every(C=>C._sizerCell)}};var $7=t=>class extends t{static get properties(){return{selectedItems:{type:Object,notify:!0,value:()=>[],sync:!0},isItemSelectable:{type:Function},__selectedKeys:{type:Object,computed:"__computeSelectedKeys(itemIdPath, selectedItems)"}}}static get observers(){return["__selectedItemsChanged(itemIdPath, selectedItems, isItemSelectable)"]}_isSelected(C){return this.__selectedKeys.has(this.getItemId(C))}__isItemSelectable(C){return!this.isItemSelectable||!C?!0:this.isItemSelectable(C)}selectItem(C){this._isSelected(C)||(this.selectedItems=[...this.selectedItems,C])}deselectItem(C){this._isSelected(C)&&(this.selectedItems=this.selectedItems.filter(H=>!this._itemsEqual(H,C)))}updated(C){super.updated(C),C.has("isItemSelectable")&&this.dispatchEvent(new CustomEvent("is-item-selectable-changed"))}__selectedItemsChanged(){this._getRenderedRows().forEach(C=>{(C.hasAttribute("selected")!==this._isSelected(C._item)||C.hasAttribute("nonselectable")!==!this.__isItemSelectable(C._item))&&this.__updateRow(C)})}__computeSelectedKeys(C,H){let V=H||[],r=new Set;return V.forEach(L=>{r.add(this.getItemId(L))}),r}};var N7="prepend",z7=t=>class extends t{static get properties(){return{multiSort:{type:Boolean,value:!1},multiSortPriority:{type:String,value:()=>N7},multiSortOnShiftClick:{type:Boolean,value:!1},_sorters:{type:Array,value:()=>[]},_previousSorters:{type:Array,value:()=>[]}}}static setDefaultMultiSortPriority(C){N7=["append","prepend"].includes(C)?C:"prepend"}ready(){super.ready(),this.addEventListener("sorter-changed",this._onSorterChanged)}_onSorterChanged(C){let H=C.target;C.stopPropagation(),H._grid=this,this.__updateSorter(H,C.detail.shiftClick,C.detail.fromSorterClick),this.__applySorters()}__removeSorters(C){C.length!==0&&(this._sorters=this._sorters.filter(H=>!C.includes(H)),this.__applySorters())}__updateSortOrders(){this._sorters.forEach(H=>{H._order=null});let C=this._getActiveSorters();C.length>1&&C.forEach((H,V)=>{H._order=V})}__updateSorter(C,H,V){if(!C.direction&&!this._sorters.includes(C))return;C._order=null;let r=this._sorters.filter(L=>L!==C);this.multiSort&&(!this.multiSortOnShiftClick||!V)||this.multiSortOnShiftClick&&H?this.multiSortPriority==="append"?this._sorters=[...r,C]:this._sorters=[C,...r]:(C.direction||this.multiSortOnShiftClick)&&(this._sorters=C.direction?[C]:[],r.forEach(L=>{L._order=null,L.direction=null}))}__applySorters(){this.__updateSortOrders(),this.dataProvider&&this.isAttached&&JSON.stringify(this._previousSorters)!==JSON.stringify(this._mapSorters())&&this.__debounceClearCache(),this.__a11yUpdateSorters(),this._previousSorters=this._mapSorters()}_getActiveSorters(){return this._sorters.filter(C=>C.direction&&C.isConnected)}_mapSorters(){return this._getActiveSorters().map(C=>({path:C.path,direction:C.direction}))}};var W7=t=>class extends t{static get properties(){return{cellPartNameGenerator:{type:Function,sync:!0}}}static get observers(){return["__cellPartNameGeneratorChanged(cellPartNameGenerator)"]}__cellPartNameGeneratorChanged(){this.generateCellPartNames()}generateCellPartNames(){B(this.$.items,C=>{C.hidden||this._generateCellPartNames(C,this.__getRowModel(C))})}_generateCellPartNames(C,H){L1(C,V=>{if(V.__generatedParts&&V.__generatedParts.forEach(r=>{_(V,r,null)}),this.cellPartNameGenerator&&!C.hasAttribute("loading")){let r=this.cellPartNameGenerator(V._column,H);V.__generatedParts=r&&r.split(" ").filter(L=>L.length>0),V.__generatedParts&&V.__generatedParts.forEach(L=>{_(V,L,!0)})}})}};var U7=t=>class extends g7(S7(y7(k7(h7(D7($7(z7(B7(R7(v7(P7(_7(b7(T7(O7(W7(F1(E7(t))))))))))))))))))){static get observers(){return["_columnTreeChanged(_columnTree)","_flatSizeChanged(_flatSize, __virtualizer, _hasData, _columnTree)"]}static get properties(){return{_safari:{type:Boolean,value:U1},_ios:{type:Boolean,value:a2},_firefox:{type:Boolean,value:C7},_android:{type:Boolean,value:l3},_touchDevice:{type:Boolean,value:G1},allRowsVisible:{type:Boolean,value:!1,reflectToAttribute:!0},isAttached:{value:!1},__gridElement:{type:Boolean,value:!0},__hasEmptyStateContent:{type:Boolean,value:!1},__emptyState:{type:Boolean,computed:"__computeEmptyState(_flatSize, __hasEmptyStateContent)"}}}get _firstVisibleIndex(){let e=this.__getFirstVisibleItem();return e?e.index:void 0}get _lastVisibleIndex(){let e=this.__getLastVisibleItem();return e?e.index:void 0}connectedCallback(){super.connectedCallback(),this.isAttached=!0,this.__virtualizer.hostConnected()}disconnectedCallback(){super.disconnectedCallback(),this.isAttached=!1,this._hideTooltip(!0)}__getFirstVisibleItem(){return this._getRenderedRows().find(e=>this._isInViewport(e))}__getLastVisibleItem(){return this._getRenderedRows().reverse().find(e=>this._isInViewport(e))}_isInViewport(e){let C=this.$.table.getBoundingClientRect(),H=e.getBoundingClientRect(),V=this.$.header.getBoundingClientRect().height,r=this.$.footer.getBoundingClientRect().height;return H.bottom>C.top+V&&H.top<C.bottom-r}_getRenderedRows(){return Array.from(this.$.items.children).filter(e=>!e.hidden).sort((e,C)=>e.index-C.index)}_getRowContainingNode(e){let C=R5("vaadin-grid-cell-content",e);return C?C.assignedSlot.parentElement.parentElement:void 0}_isItemAssignedToRow(e,C){let H=this.__getRowModel(C);return this.getItemId(e)===this.getItemId(H.item)}ready(){super.ready(),U2(this,""),U2(this.$.scroller,""),this.__virtualizer=new i5({createElements:e=>this.__createVirtualizerElements(e),updateElement:(e,C)=>{this.__updateVirtualizerElement(e,C)},scrollContainer:this.$.items,scrollTarget:this.$.table,reorderElements:!0,__disableHeightPlaceholder:!0}),this._tooltipController=new I(this),this.addController(this._tooltipController),this._tooltipController.setManual(!0),this.__emptyStateContentObserver=new j(this.$.emptystateslot,({currentNodes:e})=>{this.$.emptystatecell._content=e[0],this.__hasEmptyStateContent=!!this.$.emptystatecell._content})}updated(e){super.updated(e),e.has("__hostVisible")&&!e.get("__hostVisible")&&(this._resetKeyboardNavigation(),requestAnimationFrame(()=>this.__scrollToPendingIndexes())),(e.has("__headerRect")||e.has("__footerRect")||e.has("__itemsRect"))&&setTimeout(()=>this.__updateMinHeight()),e.has("__tableRect")&&(setTimeout(()=>this.__updateColumnsBodyContentHidden()),this.__updateHorizontalScrollPosition())}__getBodyCellCoordinates(e){if(this.$.items.contains(e)&&e.localName==="td")return{item:e.parentElement._item,column:e._column}}__focusBodyCell({item:e,column:C}){let H=this._getRenderedRows().find(r=>r._item===e),V=H&&[...H.children].find(r=>r._column===C);V&&V.focus()}_focusFirstVisibleRow(){let e=this.__getFirstVisibleItem();this.__rowFocusMode=!0,e.focus()}_flatSizeChanged(e,C,H,V){if(C&&H&&V){let r=this.shadowRoot.activeElement,L=this.__getBodyCellCoordinates(r),i=C.size||0;C.size=e,C.update(i-1,i-1),e<i&&C.update(e-1,e-1),L&&r.parentElement.hidden&&this.__focusBodyCell(L),this._resetKeyboardNavigation()}}__createVirtualizerElements(e){let C=[];for(let H=0;H<e;H++){let V=document.createElement("tr");V.setAttribute("role","row"),V.setAttribute("tabindex","-1"),_(V,"row",!0),_(V,"body-row",!0),this._columnTree&&this.__initRow(V,this._columnTree[this._columnTree.length-1],"body",!1,!0),C.push(V)}return this._columnTree&&this._columnTree[this._columnTree.length-1].forEach(H=>{H.isConnected&&H._cells&&(H._cells=[...H._cells])}),C}_createCell(e,C){let V=`vaadin-grid-cell-content-${this._contentIndex=this._contentIndex+1||0}`,r=document.createElement("vaadin-grid-cell-content");r.setAttribute("slot",V);let L=document.createElement(e);L.id=V.replace("-content-","-"),L.setAttribute("role",e==="td"?"gridcell":"columnheader"),!l3&&!a2&&(L.addEventListener("mouseenter",o=>{this.$.scroller.hasAttribute("scrolling")||this._showTooltip(o)}),L.addEventListener("mouseleave",()=>{this._hideTooltip()}),L.addEventListener("mousedown",()=>{this._hideTooltip(!0)}));let i=document.createElement("slot");if(i.setAttribute("name",V),C?._focusButtonMode){let o=document.createElement("div");o.setAttribute("role","button"),o.setAttribute("tabindex","-1"),L.appendChild(o),L._focusButton=o,L.focus=function(a){L._focusButton.focus(a)},o.appendChild(i)}else L.setAttribute("tabindex","-1"),L.appendChild(i);return L._content=r,r.addEventListener("mousedown",()=>{if(o2){let o=a=>{let M=r.contains(this.getRootNode().activeElement),s=a.composedPath().includes(r);!M&&s&&L.focus({preventScroll:!0}),document.removeEventListener("mouseup",o,!0)};document.addEventListener("mouseup",o,!0)}else setTimeout(()=>{r.contains(this.getRootNode().activeElement)||L.focus({preventScroll:!0})})}),L}__initRow(e,C,H="body",V=!1,r=!1){let L=document.createDocumentFragment();L1(e,i=>{i._vacant=!0}),e.innerHTML="",H==="body"&&(e.__cells=[],e.__detailsCell=null),C.filter(i=>!i.hidden).toSorted((i,o)=>i._order-o._order).forEach((i,o,a)=>{let M;if(H==="body"){i._cells||(i._cells=[]),M=i._cells.find(d=>d._vacant),M||(M=this._createCell("td",i),i._onCellKeyDown&&M.addEventListener("keydown",i._onCellKeyDown.bind(i)),i._cells.push(M)),_(M,"cell",!0),_(M,"body-cell",!0),M.__parentRow=e,e.__cells.push(M);let s=e===this.$.sizer;if((!i._bodyContentHidden||s)&&e.appendChild(M),s&&(i._sizerCell=M),o===a.length-1&&this.rowDetailsRenderer){this._detailsCells||(this._detailsCells=[]);let d=this._detailsCells.find(u=>u._vacant)||this._createCell("td");this._detailsCells.indexOf(d)===-1&&this._detailsCells.push(d),d._content.parentElement||L.appendChild(d._content),this._configureDetailsCell(d),d.__parentRow=e,e.appendChild(d),e.__detailsCell=d,this.__a11ySetRowDetailsCell(e,d),d._vacant=!1}r||(i._cells=[...i._cells])}else{let s=H==="header"?"th":"td";V||i.localName==="vaadin-grid-column-group"?(M=i[`_${H}Cell`],M||(M=this._createCell(s),i._onCellKeyDown&&M.addEventListener("keydown",i._onCellKeyDown.bind(i))),M._column=i,e.appendChild(M),i[`_${H}Cell`]=M):(i._emptyCells||(i._emptyCells=[]),M=i._emptyCells.find(d=>d._vacant)||this._createCell(s),M._column=i,e.appendChild(M),i._emptyCells.indexOf(M)===-1&&i._emptyCells.push(M)),_(M,"cell",!0),_(M,`${H}-cell`,!0)}M._content.parentElement||L.appendChild(M._content),M._vacant=!1,M._column=i}),H!=="body"&&this.__debounceUpdateHeaderFooterRowVisibility(e),this.appendChild(L),this._frozenCellsChanged(),this._updateFirstAndLastColumnForRow(e)}__debounceUpdateHeaderFooterRowVisibility(e){e.__debounceUpdateHeaderFooterRowVisibility=h.debounce(e.__debounceUpdateHeaderFooterRowVisibility,y,()=>this.__updateHeaderFooterRowVisibility(e))}__updateHeaderFooterRowVisibility(e){if(!e)return;let C=Array.from(e.children).filter(H=>{let V=H._column;if(V._emptyCells&&V._emptyCells.indexOf(H)>-1)return!1;if(e.parentElement===this.$.header){if(V.headerRenderer)return!0;if(V.header===null)return!1;if(V.path||V.header!==void 0)return!0}else if(V.footerRenderer)return!0;return!1});e.hidden!==!C.length&&(e.hidden=!C.length),e.parentElement===this.$.header&&(this.$.table.toggleAttribute("has-header",this.$.header.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("header")),e.parentElement===this.$.footer&&(this.$.table.toggleAttribute("has-footer",this.$.footer.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("footer")),this._resetKeyboardNavigation(),this.__a11yUpdateGridSize(this.size,this._columnTree,this.__emptyState)}__updateVirtualizerElement(e,C){this._preventScrollerRotatingCellFocus(e,C),this._columnTree&&(e.index=C,this.__ensureRowItem(e),this.__ensureRowHierarchy(e),this.__updateRow(e))}_columnTreeChanged(e){this._renderColumnTree(e),this.__updateColumnsBodyContentHidden()}__updateRowOrderParts(e){d1(e,{first:e.index===0,last:e.index===this._flatSize-1,odd:e.index%2!==0,even:e.index%2===0})}__updateRowStateParts(e,{item:C,expanded:H,selected:V,detailsOpened:r}){d1(e,{expanded:H,collapsed:this.__isRowExpandable(e),selected:V,nonselectable:this.__isItemSelectable(C)===!1,"details-opened":r})}__computeEmptyState(e,C){return e===0&&C}_renderColumnTree(e){for(B(this.$.items,C=>{this.__initRow(C,e[e.length-1],"body",!1,!0),this.__updateRow(C)});this.$.header.children.length<e.length;){let C=document.createElement("tr");C.setAttribute("role","row"),C.setAttribute("tabindex","-1"),_(C,"row",!0),_(C,"header-row",!0),this.$.header.appendChild(C);let H=document.createElement("tr");H.setAttribute("role","row"),H.setAttribute("tabindex","-1"),_(H,"row",!0),_(H,"footer-row",!0),this.$.footer.appendChild(H)}for(;this.$.header.children.length>e.length;)this.$.header.removeChild(this.$.header.firstElementChild),this.$.footer.removeChild(this.$.footer.firstElementChild);B(this.$.header,(C,H)=>{this.__initRow(C,e[H],"header",H===e.length-1)}),B(this.$.footer,(C,H)=>{this.__initRow(C,e[e.length-1-H],"footer",H===0)}),this.__initRow(this.$.sizer,e[e.length-1]),this.__updateHeaderFooterRowParts("header"),this.__updateHeaderFooterRowParts("footer"),this._resizeHandler(),this._frozenCellsChanged(),this._updateFirstAndLastColumn(),this._resetKeyboardNavigation(),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows(),this.generateCellPartNames(),this.__updateHeaderAndFooter()}__updateHeaderFooterRowParts(e){let C=[...this.$[e].querySelectorAll("tr:not([hidden])")];[...this.$[e].children].forEach(H=>{_(H,`first-${e}-row`,H===C.at(0)),_(H,`last-${e}-row`,H===C.at(-1)),$(H).forEach(V=>{_(V,`first-${e}-row-cell`,H===C.at(0)),_(V,`last-${e}-row-cell`,H===C.at(-1))})})}__updateRowLoading(e,C){let H=$(e);s2(e,"loading",C),n2(H,"loading-row-cell",C),C&&this._generateCellPartNames(e)}__updateRow(e){this.__a11yUpdateRowRowindex(e),this.__updateRowOrderParts(e);let C=this.__getRowItem(e);if(C)this.__updateRowLoading(e,!1);else{this.__updateRowLoading(e,!0);return}e._item=C;let H=this.__getRowModel(e);this._toggleDetailsCell(e,H.detailsOpened),this.__a11yUpdateRowLevel(e,H.level),this.__a11yUpdateRowSelected(e,H.selected),this.__updateRowStateParts(e,H),this._generateCellPartNames(e,H),this._filterDragAndDrop(e,H),this.__updateDragSourceParts(e,H),B(e,V=>{if(!(V._column&&!V._column.isConnected)&&V._renderer){let r=V._column||this;V._renderer.call(r,V._content,r,H)}}),this._updateDetailsCellHeight(e),this.__a11yUpdateRowExpanded(e,H.expanded)}_resizeHandler(){this._updateDetailsCellHeights(),this.__updateHorizontalScrollPosition()}__getRowModel(e){return{index:e.index,item:e._item,level:this.__getRowLevel(e),expanded:this._isExpanded(e._item),selected:this._isSelected(e._item),hasChildren:this._hasChildren(e._item),detailsOpened:!!this.rowDetailsRenderer&&this._isDetailsOpened(e._item)}}_showTooltip(e){if(this._tooltipController.node?.isConnected){let H=e.target;if(!this.__isCellFullyVisible(H))return;this._tooltipController.setTarget(H),this._tooltipController.setContext(this.getEventContext(e)),this._tooltipController.open({focus:e.type==="focusin",hover:e.type==="mouseenter"})}}__isCellFullyVisible(e){if(e.hasAttribute("frozen")||e.hasAttribute("frozen-to-end"))return!0;let{left:C,right:H}=this.getBoundingClientRect(),V=[...e.parentNode.children].find(i=>i.hasAttribute("last-frozen"));if(V){let i=V.getBoundingClientRect();C=this.__isRTL?C:i.right,H=this.__isRTL?i.left:H}let r=[...e.parentNode.children].find(i=>i.hasAttribute("first-frozen-to-end"));if(r){let i=r.getBoundingClientRect();C=this.__isRTL?i.right:C,H=this.__isRTL?H:i.left}let L=e.getBoundingClientRect();return L.left>=C&&L.right<=H}_hideTooltip(e){this._tooltipController.close(e)}requestContentUpdate(){this.__updateHeaderAndFooter(),this.__updateVisibleRows()}__updateHeaderAndFooter(){(this._columnTree||[]).forEach(e=>{e.forEach(C=>{C._renderHeaderAndFooter&&C._renderHeaderAndFooter()})})}__updateVisibleRows(e,C){this.__virtualizer?.update(e,C)}__updateMinHeight(){let C=this.$.header.clientHeight,H=this.$.footer.clientHeight,V=this.$.table.offsetHeight-this.$.table.clientHeight,r=C+36+H+V;this.__minHeightStyleSheet||(this.__minHeightStyleSheet=new CSSStyleSheet,this.shadowRoot.adoptedStyleSheets.push(this.__minHeightStyleSheet)),this.__minHeightStyleSheet.replaceSync(`:host { --_grid-min-height: ${r}px; }`)}};var _3=class extends U7(T(g(f(S(c))))){static get is(){return"vaadin-grid"}static get styles(){return p7}render(){return n`
      <div
        id="scroller"
        ?safari="${this._safari}"
        ?ios="${this._ios}"
        ?loading="${this.loading}"
        ?column-reordering-allowed="${this.columnReorderingAllowed}"
        ?empty-state="${this.__emptyState}"
      >
        <table
          id="table"
          role="treegrid"
          aria-multiselectable="true"
          tabindex="0"
          aria-label="${r1(this.accessibleName)}"
        >
          <caption id="sizer" part="row"></caption>
          <thead id="header" role="rowgroup"></thead>
          <tbody id="items" role="rowgroup"></tbody>
          <tbody id="emptystatebody">
            <tr id="emptystaterow">
              <td part="empty-state" class="empty-state" id="emptystatecell" tabindex="0">
                <slot name="empty-state" id="emptystateslot"></slot>
              </td>
            </tr>
          </tbody>
          <tfoot id="footer" role="rowgroup"></tfoot>
        </table>

        <div part="reorder-ghost" class="reorder-ghost"></div>
      </div>

      <slot name="tooltip"></slot>

      <div id="focusexit" tabindex="0"></div>
    `}};x(_3);var G7=p`
  :host {
    display: inline-flex;
    max-width: 100%;
    pointer-events: none;
  }

  /* Don't expand/collapse when clicking #level-spacer */
  [part],
  slot {
    pointer-events: auto;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([leaf])) {
    cursor: var(--vaadin-clickable-cursor);
  }

  #level-spacer,
  [part='toggle'] {
    flex: none;
  }

  #level-spacer {
    width: calc(var(--_level, 0) * var(--vaadin-grid-tree-toggle-level-offset, 16px));
  }

  /* Baseline alignment */
  #level-spacer::before {
    content: '\\2003' / '';
    display: inline-block;
    width: 0;
  }

  [part='toggle'] {
    margin-inline-end: var(--vaadin-gap-s);
  }

  [part='toggle']::before {
    content: '';
    display: block;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    background: currentColor;
    mask: var(--_vaadin-icon-chevron-down) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
  }

  :host(:not([expanded])) [part='toggle']::before {
    rotate: -90deg;
  }

  :host(:not([expanded]):dir(rtl)) [part='toggle']::before {
    rotate: 90deg;
  }

  @media (prefers-reduced-motion: no-preference) {
    [part='toggle']::before {
      transition: var(--_non-focused-row-none, rotate 120ms);
    }
  }

  :host([leaf]) [part='toggle'] {
    visibility: hidden;
  }

  slot {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }

  @media (forced-colors: active) {
    [part='toggle']::before {
      background: CanvasText;
    }
  }
`;var j7=t=>class extends t{static get properties(){return{level:{type:Number,value:0,observer:"_levelChanged",sync:!0},leaf:{type:Boolean,value:!1,reflectToAttribute:!0},expanded:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0,sync:!0}}}constructor(){super(),this.addEventListener("click",e=>this._onClick(e))}_onClick(e){this.leaf||f3(e.target)||e.target instanceof HTMLLabelElement||(e.preventDefault(),this.expanded=!this.expanded)}_levelChanged(e){let C=Number(e).toString();this.style.setProperty("--_level",C)}};var b3=class extends j7(g(k(f(S(c))))){static get is(){return"vaadin-grid-tree-toggle"}static get styles(){return G7}render(){return n`
      <span id="level-spacer"></span>
      <span part="toggle"></span>
      <slot></slot>
    `}};x(b3);var q7=p`
  :host {
    display: block;
    width: 100%; /* prevent collapsing inside non-stretching column flex */
    height: var(--vaadin-progress-bar-height, 0.5lh);
    contain: layout size;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='bar'] {
    box-sizing: border-box;
    height: 100%;
    --_padding: var(--vaadin-progress-bar-padding, 0px);
    padding: var(--_padding);
    background: var(--vaadin-progress-bar-background, var(--vaadin-background-container));
    border-radius: var(--vaadin-progress-bar-border-radius, var(--vaadin-radius-m));
    border: var(--vaadin-progress-bar-border-width, 1px) solid
      var(--vaadin-progress-bar-border-color, var(--vaadin-border-color-secondary));
  }

  [part='value'] {
    box-sizing: border-box;
    height: 100%;
    width: calc(var(--vaadin-progress-value) * 100%);
    background: var(--vaadin-progress-bar-value-background, var(--vaadin-border-color));
    border-radius: calc(
      var(--vaadin-progress-bar-border-radius, var(--vaadin-radius-m)) - var(
          --vaadin-progress-bar-border-width,
          1px
        ) - var(--_padding)
    );
    transition: width 150ms;
  }

  /* Indeterminate progress */
  :host([indeterminate]) [part='value'] {
    --_w-min: clamp(8px, 5%, 16px);
    --_w-max: clamp(16px, 20%, 128px);
    animation: indeterminate var(--vaadin-progress-bar-animation-duration, 1s) linear infinite alternate;
    width: var(--_w-min);
  }

  :host([indeterminate][aria-valuenow]) [part='value'] {
    animation-delay: 150ms;
  }

  @keyframes indeterminate {
    0% {
      animation-timing-function: ease-in;
    }

    20% {
      margin-inline-start: 0%;
      width: var(--_w-max);
    }

    50% {
      margin-inline-start: calc(50% - var(--_w-max) / 2);
    }

    80% {
      width: var(--_w-max);
      margin-inline-start: calc(100% - var(--_w-max));
      animation-timing-function: ease-out;
    }

    100% {
      width: var(--_w-min);
      margin-inline-start: calc(100% - var(--_w-min));
    }
  }

  @keyframes indeterminate-reduced {
    100% {
      opacity: 0.2;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part='value'] {
      transition: none;
    }

    :host([indeterminate]) [part='value'] {
      width: 25%;
      animation: indeterminate-reduced 2s linear infinite alternate;
    }
  }

  @media (forced-colors: active) {
    [part='bar'] {
      border-width: max(1px, var(--vaadin-progress-bar-border-width));
    }

    [part='value'] {
      background: CanvasText !important;
    }
  }
`;var Q7=t=>class extends t{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(C,H,V){let r=this._normalizeValue(C,H,V);this.style.setProperty("--vaadin-progress-value",r)}_valueChanged(C){this.setAttribute("aria-valuenow",C)}_minChanged(C){this.setAttribute("aria-valuemin",C)}_maxChanged(C){this.setAttribute("aria-valuemax",C)}_normalizeValue(C,H,V){let r;return!C&&C!==0?r=0:H>=V?r=1:(r=(C-H)/(V-H),r=Math.min(Math.max(r,0),1)),r}};var y3=class extends Q7(T(g(f(S(c))))){static get is(){return"vaadin-progress-bar"}static get styles(){return q7}render(){return n`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};x(y3);var K7=p`
  :host {
    display: flex;
    align-items: center;
    --_radius: var(--vaadin-input-field-border-radius, var(--vaadin-radius-m));
    border-radius:
      /* See https://developer.mozilla.org/en-US/docs/Web/CSS/border-radius */
      var(--vaadin-input-field-top-start-radius, var(--_radius))
      var(--vaadin-input-field-top-end-radius, var(--_radius))
      var(--vaadin-input-field-bottom-end-radius, var(--_radius))
      var(--vaadin-input-field-bottom-start-radius, var(--_radius));
    border: var(--vaadin-input-field-border-width, 1px) solid
      var(--vaadin-input-field-border-color, var(--vaadin-border-color));
    box-sizing: border-box;
    cursor: text;
    padding: var(
      --vaadin-input-field-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    gap: var(--vaadin-input-field-gap, var(--vaadin-gap-s));
    background: var(--vaadin-input-field-background, var(--vaadin-background-color));
    color: var(--vaadin-input-field-value-color, var(--vaadin-text-color));
    font-size: var(--vaadin-input-field-value-font-size, inherit);
    line-height: var(--vaadin-input-field-value-line-height, inherit);
    font-weight: var(--vaadin-input-field-value-font-weight, 400);
  }

  :host([dir='rtl']) {
    --_radius: var(--vaadin-input-field-border-radius, var(--vaadin-radius-m));
    border-radius:
      /* Don't use logical props, see https://github.com/vaadin/vaadin-time-picker/issues/145 */
      var(--vaadin-input-field-top-end-radius, var(--_radius))
      var(--vaadin-input-field-top-start-radius, var(--_radius))
      var(--vaadin-input-field-bottom-start-radius, var(--_radius))
      var(--vaadin-input-field-bottom-end-radius, var(--_radius));
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Reset the native input styles */
  ::slotted(:is(input, textarea)) {
    appearance: none;
    align-self: stretch;
    box-sizing: border-box;
    flex: auto;
    white-space: nowrap;
    overflow: hidden;
    width: 100%;
    height: auto;
    outline: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    min-width: 0;
    font: inherit;
    font-size: 1em;
    color: inherit;
    background: transparent;
    cursor: inherit;
    text-align: inherit;
    caret-color: var(--vaadin-input-field-value-color);
  }

  ::slotted(*) {
    flex: none;
  }

  slot[name$='fix'] {
    cursor: auto;
  }

  ::slotted(:is(input, textarea))::placeholder {
    /* Use ::slotted(:is(input, textarea):placeholder-shown) to style the placeholder */
    /* because ::slotted(...)::placeholder does not work in Safari. */
    font: inherit;
    color: inherit;
  }

  ::slotted(:is(input, textarea):placeholder-shown) {
    color: var(--vaadin-input-field-placeholder-color, var(--vaadin-text-color-secondary));
  }

  :host(:focus-within) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-input-field-border-width, 1px) * -1);
  }

  :host([invalid]) {
    --vaadin-input-field-border-color: var(--vaadin-input-field-error-color, var(--vaadin-text-color));
  }

  :host([readonly]) {
    border-style: dashed;
  }

  :host([readonly]:focus-within) {
    outline-style: dashed;
    --vaadin-input-field-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-input-field-value-color: var(--vaadin-input-field-disabled-text-color, var(--vaadin-text-color-disabled));
    --vaadin-input-field-background: var(
      --vaadin-input-field-disabled-background,
      var(--vaadin-background-container-strong)
    );
    --vaadin-input-field-border-color: transparent;
  }

  :host([theme~='align-start']) slot:not([name])::slotted(*) {
    text-align: start;
  }

  :host([theme~='align-center']) slot:not([name])::slotted(*) {
    text-align: center;
  }

  :host([theme~='align-end']) slot:not([name])::slotted(*) {
    text-align: end;
  }

  :host([theme~='align-left']) slot:not([name])::slotted(*) {
    text-align: left;
  }

  :host([theme~='align-right']) slot:not([name])::slotted(*) {
    text-align: right;
  }

  @media (forced-colors: active) {
    :host {
      --vaadin-input-field-background: Field;
      --vaadin-input-field-value-color: FieldText;
      --vaadin-input-field-placeholder-color: GrayText;
    }

    :host([disabled]) {
      --vaadin-input-field-value-color: GrayText;
      --vaadin-icon-color: GrayText;
    }
  }
`;var O3=class extends g(k(f(S(c)))){static get is(){return"vaadin-input-container"}static get styles(){return K7}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return n`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",e=>{e.target===this&&e.preventDefault()}),this.addEventListener("click",e=>{e.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(C=>C.focus&&C.focus())})}};x(O3);var X7=p`
  :host {
    align-items: center;
    border-radius: var(--vaadin-item-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    column-gap: var(--vaadin-item-gap, var(--vaadin-gap-s));
    height: var(--vaadin-item-height, auto);
    padding: var(--vaadin-item-padding, var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container));
    -webkit-tap-highlight-color: transparent;
  }

  :host([focus-ring]) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) / -1);
  }

  :host([disabled]) {
    cursor: var(--vaadin-disabled-cursor);
    opacity: 0.5;
    pointer-events: var(--_vaadin-item-disabled-pointer-events, none);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='checkmark'] {
    color: var(--vaadin-item-checkmark-color, inherit);
    display: var(--vaadin-item-checkmark-display, none);
    visibility: hidden;
  }

  [part='checkmark']::before {
    content: '';
    display: block;
    background: currentColor;
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-checkmark) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    width: var(--vaadin-icon-size, 1lh);
  }

  :host([selected]) [part='checkmark'] {
    visibility: visible;
  }

  [part='content'] {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: inherit;
    justify-content: var(--vaadin-item-text-align, start);
  }

  @media (forced-colors: active) {
    [part='checkmark']::before {
      background: CanvasText;
    }
  }
`;var Y7=t=>class extends R1(B1(t)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(C){this._value=C}ready(){super.ready();let C=this.getAttribute("value");C!==null&&(this.value=C),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(C){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(C)}_shouldSetActive(C){return!this.disabled&&!(C.type==="keydown"&&C.defaultPrevented)}_selectedChanged(C){this.setAttribute("aria-selected",C)}_disabledChanged(C){super._disabledChanged(C),C&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(C){super._onKeyDown(C),this._activeKeys.includes(C.key)&&!C.defaultPrevented&&(C.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var w3=class extends Y7(g(k(f(S(c))))){static get is(){return"vaadin-select-item"}static get styles(){return X7}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return n`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};x(w3);var J7=t=>class extends K(t){get focused(){return(this._getItems()||[]).find(E1)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(C){let H=this._getFocusableIndex();H>=0&&this._focus(H,C)}_getFocusableIndex(){let C=this._getItems();return Array.isArray(C)?this._getAvailableIndex(C,0,null,H=>!t1(H)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(C){if(super._onKeyDown(C),C.metaKey||C.ctrlKey)return;let{key:H,shiftKey:V}=C,r=this._getItems()||[],L=r.indexOf(this.focused),i,o,M=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(H,V)?(o=-M,i=L-M):this.__isNextKeyPressed(H,V)?(o=M,i=L+M):H==="Home"?(o=1,i=0):H==="End"&&(o=-1,i=r.length-1),i=this._getAvailableIndex(r,i,o,s=>!t1(s)),!(this._tabNavigation&&H==="Tab"&&(i>L&&C.shiftKey||i<L&&!C.shiftKey||i===L))&&i>=0&&(C.preventDefault(),this._focus(i,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(C,H){return this._vertical?C==="ArrowUp":C==="ArrowLeft"||this._tabNavigation&&C==="Tab"&&H}__isNextKeyPressed(C,H){return this._vertical?C==="ArrowDown":C==="ArrowRight"||this._tabNavigation&&C==="Tab"&&!H}_focus(C,H,V=!1){let r=this._getItems();this._focusItem(r[C],H,V)}_focusItem(C,H){C&&C.focus(H)}_getAvailableIndex(C,H,V,r){let L=C.length,i=H;for(let o=0;typeof i=="number"&&o<L;o+=1,i+=V||1){i<0?i=L-1:i>=L&&(i=0);let a=C[i];if(this._isItemFocusable(a)&&this.__isMatchingItem(a,r))return i}return-1}__isMatchingItem(C,H){return typeof H=="function"?H(C):!0}_isItemFocusable(C){return!C.hasAttribute("disabled")}};var C4=t=>class extends J7(t){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(C){this._observer&&this._observer.flush();let H=Array.isArray(this.items)?this.items:[],V=this._getAvailableIndex(H,0,null,r=>r.tabIndex===0&&!t1(r));V>=0?this._focus(V,C):super.focus(C)}ready(){super.ready(),this.addEventListener("click",H=>this._onClick(H));let C=this.shadowRoot.querySelector("slot:not([name])");this._observer=new j(C,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(C,H,V,r){if(!r&&C){this.setAttribute("aria-orientation",H||"vertical"),C.forEach(i=>{H?i.setAttribute("orientation",H):i.removeAttribute("orientation")}),this._setFocusable(V<0||!V?0:V);let L=C[V];C.forEach(i=>{i.selected=i===L}),L&&!L.disabled&&this._scrollToItem(V)}}_filterItems(C){return C.filter(H=>H._hasVaadinItemMixin)}_onClick(C){if(C.metaKey||C.shiftKey||C.ctrlKey||C.defaultPrevented)return;let H=this._filterItems(C.composedPath())[0],V;H&&!H.disabled&&(V=this.items.indexOf(H))>=0&&(this.selected=V)}_searchKey(C,H){this._searchReset=h.debounce(this._searchReset,P.after(500),()=>{this._searchBuf=""}),this._searchBuf+=H.toLowerCase(),this.items.some(r=>this.__isMatchingKey(r))||(this._searchBuf=H.toLowerCase());let V=this._searchBuf.length===1?C+1:C;return this._getAvailableIndex(this.items,V,1,r=>this.__isMatchingKey(r)&&getComputedStyle(r).display!=="none")}__isMatchingKey(C){return C.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(C){if(C.metaKey||C.ctrlKey)return;let H=C.key,V=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(H)&&H.length===1){let r=this._searchKey(V,H);r>=0&&this._focus(r);return}super._onKeyDown(C)}_setFocusable(C){C=this._getAvailableIndex(this.items,C,1);let H=this.items[C];this.items.forEach(V=>{V.tabIndex=V===H?0:-1})}_focus(C,H){this.items.forEach((V,r)=>{V.focused=r===C}),this._setFocusable(C),this._scrollToItem(C),super._focus(C,H??{preventScroll:!0})}_scrollToItem(C){let H=this._getItems()[C];H&&H.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(C){if(this._vertical)this._scrollerElement.scrollTop+=C;else{let H=this.getAttribute("dir")||"ltr",V=d5(this._scrollerElement,H)+C;F7(this._scrollerElement,H,V)}}_isItemFocusable(C){return C.disabled&&C.__shouldAllowFocusWhenDisabled?C.__shouldAllowFocusWhenDisabled():super._isItemFocusable(C)}};var e4=p`
  :host {
    --vaadin-item-checkmark-display: block;
    display: flex;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='items'] {
    height: 100%;
    overflow-y: auto;
    width: 100%;
  }

  [part='items'] ::slotted(hr) {
    border-color: var(--vaadin-divider-color, var(--vaadin-border-color-secondary));
    border-width: 0 0 1px;
    margin: 4px 8px;
    margin-inline-start: calc(var(--vaadin-icon-size, 1lh) + var(--vaadin-item-gap, var(--vaadin-gap-s)) + 8px);
  }
`;var k3=class extends C4(g(k(f(S(c))))){static get is(){return"vaadin-select-list-box"}static get styles(){return e4}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return n`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};x(k3);var H4=p`
  :host {
    align-items: flex-start;
    justify-content: flex-start;
  }

  [part='overlay'] {
    min-width: var(--vaadin-select-overlay-width, var(--_vaadin-select-overlay-default-width));
  }

  [part='content'] {
    padding: var(--vaadin-item-overlay-padding, 4px);
  }

  [part='backdrop'] {
    background: transparent;
  }
`;var T3={start:"top",end:"bottom"},P3={start:"left",end:"right"},V4=new ResizeObserver(t=>{setTimeout(()=>{t.forEach(e=>{e.target.__overlay&&e.target.__overlay._updatePosition()})})}),t4=t=>class extends t{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(C){if(super.updated(C),C.has("positionTarget")){let V=C.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&V||this.positionTarget&&!V&&this.__margins)&&this.__resetPosition()}(C.has("opened")||C.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(V=>C.has(V))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=l0(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(C=>{C.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=t7(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(C=>{C.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(C,H){if(this.__removeUpdatePositionEventListeners(),H&&(H.__overlay=null,V4.unobserve(H),C&&(this.__addUpdatePositionEventListeners(),H.__overlay=this,V4.observe(H))),C){let V=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(r=>{this.__margins[r]=parseInt(V[r],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(C){C.target instanceof Node&&this._deepContains(C.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),E(this,"bottom-aligned",!1),E(this,"top-aligned",!1),E(this,"end-aligned",!1),E(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let C=this.positionTarget.getBoundingClientRect();if(C.width===0&&C.height===0&&this.opened){this.opened=!1;return}let H=this.__shouldAlignStartVertically(C);this.style.justifyContent=H?"flex-start":"flex-end";let V=this.__isRTL,r=this.__shouldAlignStartHorizontally(C,V),L=!V&&r||V&&!r;this.style.alignItems=L?"flex-start":"flex-end";let i=this.getBoundingClientRect(),o=this.__calculatePositionInOneDimension(C,i,this.noVerticalOverlap,T3,this,H),a=this.__calculatePositionInOneDimension(C,i,this.noHorizontalOverlap,P3,this,r);Object.assign(this.style,o,a),E(this,"bottom-aligned",!H),E(this,"top-aligned",H),E(this,"end-aligned",!L),E(this,"start-aligned",L)}__shouldAlignStartHorizontally(C,H){let V=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let r=Math.min(window.innerWidth,document.documentElement.clientWidth),L=!H&&this.horizontalAlign==="start"||H&&this.horizontalAlign==="end";return this.__shouldAlignStart(C,V,r,this.__margins,L,this.noHorizontalOverlap,P3)}__shouldAlignStartVertically(C){let H=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let V=Math.min(window.innerHeight,document.documentElement.clientHeight),r=this.verticalAlign==="top";return this.__shouldAlignStart(C,H,V,this.__margins,r,this.noVerticalOverlap,T3)}__shouldAlignStart(C,H,V,r,L,i,o){let a=V-C[i?o.end:o.start]-r[o.end],M=C[i?o.start:o.end]-r[o.start],s=L?a:M,u=s>(L?M:a)||s>H;return L===u}__adjustBottomProperty(C,H,V){let r;if(C===H.end){if(H.end===T3.end){let L=Math.min(window.innerHeight,document.documentElement.clientHeight);if(V>L&&this.__oldViewportHeight){let i=this.__oldViewportHeight-L;r=V-i}this.__oldViewportHeight=L}if(H.end===P3.end){let L=Math.min(window.innerWidth,document.documentElement.clientWidth);if(V>L&&this.__oldViewportWidth){let i=this.__oldViewportWidth-L;r=V-i}this.__oldViewportWidth=L}}return r}__calculatePositionInOneDimension(C,H,V,r,L,i){let o=i?r.start:r.end,a=i?r.end:r.start,M=parseFloat(L.style[o]||getComputedStyle(L)[o]),s=this.__adjustBottomProperty(o,r,M),d=H[i?r.start:r.end]-C[V===i?r.end:r.start],u=s?`${s}px`:`${M+d*(i?-1:1)}px`;return{[o]:u,[a]:""}}};var r4=t=>class extends t4(t5(k(t))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let C=document.createElement("div");C.setAttribute("slot","overlay"),this.owner.appendChild(C),this.__savedRoot=C}return this.__savedRoot}_shouldCloseOnOutsideClick(C){return!0}_mouseDownListener(C){super._mouseDownListener(C),C.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(C=>C.localName!=="style")}_updateOverlayWidth(C,H){C&&H&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${H.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let C=this._getMenuElement();this.owner._assignMenuElement(C)}}};var R3=class extends r4(g(f(S(c)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[M2,H4]}render(){return n`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(e){super.updated(e),e.has("renderer")&&this.requestContentUpdate()}};x(R3);var L4=p`
  :host {
    min-height: 1lh;
    outline: none;
    overflow: hidden;
    white-space: nowrap;
    width: 100%;
    display: flex;
    align-items: center;
  }

  ::slotted(*) {
    padding: 0;
    cursor: inherit;
  }

  .vaadin-button-container,
  [part='label'] {
    display: contents;
  }

  :host([placeholder]) {
    color: var(--vaadin-input-field-placeholder-color, var(--vaadin-text-color-secondary));
  }

  :host([disabled]) {
    pointer-events: none;
  }
`;var E3=class extends I1(g(f(S(c)))){static get is(){return"vaadin-select-value-button"}static get styles(){return L4}render(){return n`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};x(E3);var i4=p`
  [part$='button'] {
    color: var(--vaadin-input-field-button-text-color, var(--vaadin-text-color-secondary));
    cursor: var(--vaadin-clickable-cursor);
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
    /* Ensure minimum click target (WCAG) */
    padding: max(0px, (24px - var(--vaadin-icon-size, 1lh)) / 2);
    margin: min(0px, (24px - var(--vaadin-icon-size, 1lh)) / -2);
  }

  /* Icon */
  [part$='button']::before {
    background: currentColor;
    content: '';
    display: block;
    height: var(--vaadin-icon-size, 1lh);
    width: var(--vaadin-icon-size, 1lh);
    mask-size: var(--vaadin-icon-visual-size, 100%);
    mask-position: 50%;
    mask-repeat: no-repeat;
  }

  :host(:is(:not([clear-button-visible][has-value]), [disabled], [readonly])) [part~='clear-button'] {
    display: none;
  }

  [part~='clear-button']::before {
    mask-image: var(--_vaadin-icon-cross);
  }

  :host(:is([readonly], [disabled])) [part$='button'] {
    color: var(--vaadin-text-color-disabled);
    cursor: var(--vaadin-disabled-cursor);
  }

  @media (forced-colors: active) {
    [part$='button']::before {
      background: CanvasText;
    }

    :host([disabled]) [part$='button'] {
      color: GrayText;
    }

    :host([disabled]) [part$='button']::before {
      background: GrayText;
    }
  }
`;var A5=[G2,i4];var o4=p`
  :host {
    position: relative;
  }

  ::slotted([slot='value']) {
    flex: 1;
  }

  ::slotted(div[slot='overlay']) {
    display: contents;
  }

  :host(:not([focus-ring])) [part='input-field'] {
    outline: none;
  }

  :host([readonly]:not([focus-ring])) [part='input-field'] {
    --vaadin-input-field-border-color: inherit;
  }

  [part='input-field'],
  :host(:not([readonly])) ::slotted([slot='value']) {
    cursor: var(--vaadin-clickable-cursor);
  }

  [part~='toggle-button']::before {
    mask-image: var(--_vaadin-icon-chevron-down);
  }

  :host([readonly]) [part~='toggle-button'] {
    display: none;
  }

  :host([theme~='align-start']) {
    --vaadin-item-text-align: start;
  }

  :host([theme~='align-center']) {
    --vaadin-item-text-align: center;
  }

  :host([theme~='align-end']) {
    --vaadin-item-text-align: end;
  }

  :host([theme~='align-left']) {
    --vaadin-item-text-align: left;
  }

  :host([theme~='align-right']) {
    --vaadin-item-text-align: right;
  }

  :host([theme~='align-start']) ::slotted([slot='value']) {
    justify-content: start;
  }

  :host([theme~='align-center']) ::slotted([slot='value']) {
    justify-content: center;
  }

  :host([theme~='align-end']) ::slotted([slot='value']) {
    justify-content: end;
  }

  :host([theme~='align-left']) ::slotted([slot='value']) {
    justify-content: left;
  }

  :host([theme~='align-right']) ::slotted([slot='value']) {
    justify-content: right;
  }
`;var p5=class{constructor(e,C){this.query=e,this.callback=C,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(e){typeof this.callback=="function"&&this.callback(e.matches)}};var m5=class extends R{constructor(e){super(e,"value","vaadin-select-value-button",{initializer:(C,H)=>{H._setFocusElement(C),H.ariaTarget=C,H.stateTarget=C,C.setAttribute("aria-haspopup","listbox")}})}};var a4=t=>class extends M1(n1(K(N1(t)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${z2()}`,this._srLabelController=new $1(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new m5(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new p5(this._phoneMediaQuery,C=>{this._phone=C})),this._tooltipController=new I(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(C){super.updated(C),C.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(C){super._requiredChanged(C),C===!1&&this._requestValidation()}__itemsChanged(C,H){(C||H)&&this.requestContentUpdate()}_assignMenuElement(C){C&&C!==this.__lastMenuElement&&(this._menuElement=C,this.__initMenuItems(C),C.addEventListener("items-changed",()=>{this.__initMenuItems(C)}),C.addEventListener("selected-changed",()=>this.__updateValueButton()),C.addEventListener("keydown",H=>this._onKeyDownInside(H),!0),C.addEventListener("click",H=>{let V=H.composedPath().find(r=>r._hasVaadinItemMixin);this.__dispatchChangePending=V?.value!==void 0&&V.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=C),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(C){C.items&&(this._items=C.items)}_valueChanged(C,H){this.toggleAttribute("has-value",!!C),H!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(C){this.disabled||(C.preventDefault(),this.opened=!this.readonly)}_onEscape(C){this.opened&&(C.stopPropagation(),this.opened=!1)}_onToggleMouseDown(C){C.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(C){if(super._onKeyDown(C),!(C.altKey||C.shiftKey||C.ctrlKey||C.metaKey)&&C.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(C.key))C.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(C.key)&&C.key.length===1){let V=this._menuElement.selected??-1,r=this._menuElement._searchKey(V,C.key);r>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=r)}}}_onKeyDownInside(C){C.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(C,H){if(C){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let V=this.hasAttribute("focus-ring");this._openedWithFocusRing=V,V&&this.removeAttribute("focus-ring")}else H&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(C,H){H&&H.setAttribute("aria-expanded",C?"true":"false")}_updateAriaLive(C){this.focusElement&&(C?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(C){let H,V=C.getAttribute("label");V?H=this.__createItemElement({label:V}):H=C.cloneNode(!0),H._sourceItem=C,this.__appendValueItemElement(H,this.focusElement),H.selected=!0}__createItemElement(C){let H=document.createElement(C.component||"vaadin-select-item");return C.label&&(H.textContent=C.label),C.value&&(H.value=C.value),C.disabled&&(H.disabled=C.disabled),C.className&&(H.className=C.className),H}__appendValueItemElement(C,H){H.appendChild(C),C.removeAttribute("tabindex"),C.removeAttribute("aria-selected"),C.removeAttribute("role"),C.removeAttribute("focused"),C.removeAttribute("focus-ring"),C.removeAttribute("active"),C.setAttribute("id",this._itemId)}_accessibleNameChanged(C){this._srLabelController.setLabel(C),this._setCustomAriaLabelledBy(C?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(C){this._setCustomAriaLabelledBy(C)}_setCustomAriaLabelledBy(C){let H=this._getLabelIdWithItemId(C);this._fieldAriaController.setLabelId(H,!0)}_getLabelIdWithItemId(C){let V=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return C?`${C} ${V}`.trim():null}__updateValueButton(){let C=this.focusElement;if(!C)return;C.innerHTML="";let H=this._items?this._items[this._menuElement.selected]:void 0;if(C.removeAttribute("placeholder"),this._hasContent(H))this.__attachSelectedItem(H);else if(this.placeholder){let r=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(r,C),C.setAttribute("placeholder","")}!this._valueChanging&&H&&(this._selectedChanging=!0,this.value=H.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let V=H||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};s1(C,"aria-labelledby",V),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(C){if(!C)return!1;let H=!!(C.hasAttribute("label")?C.getAttribute("label"):C.textContent.trim()),V=C.childElementCount>0;return H||V}_updateSelectedItem(C,H,V){if(H){let r=C==null?C:C.toString();this._menuElement.selected=H.reduce((L,i,o)=>L===void 0&&i.value===r?o:L,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else V&&this.__updateValueButton()}_shouldRemoveFocus(C){return!this.contains(C.relatedTarget)}_setFocused(C){super._setFocused(C),!C&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(C,H){if(!this.items||this.items.length===0){C.textContent="";return}let V=C.firstElementChild;V||(V=document.createElement("vaadin-select-list-box"),C.appendChild(V)),V.textContent="",this.items.forEach(r=>{V.appendChild(this.__createItemElement(r))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var B3=class extends a4(T(g(f(S(c))))){static get is(){return"vaadin-select"}static get styles(){return[A5,P2,o4]}render(){return n`
      <div class="vaadin-select-container">
        <div part="label" @click="${this._onClick}">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true" @click="${this.focus}"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          theme="${r1(this._theme)}"
          @click="${this._onClick}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="value"></slot>
          <div
            part="field-button toggle-button"
            slot="suffix"
            aria-hidden="true"
            @mousedown="${this._onToggleMouseDown}"
          ></div>
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
      </div>

      <vaadin-select-overlay
        id="overlay"
        .owner="${this}"
        .positionTarget="${this._inputContainer}"
        .opened="${this.opened}"
        .withBackdrop="${this._phone}"
        .renderer="${this.renderer||this.__defaultRenderer}"
        ?phone="${this._phone}"
        theme="${r1(this._theme)}"
        ?no-vertical-overlap="${this.noVerticalOverlap}"
        exportparts="backdrop, overlay, content"
        @opened-changed="${this._onOpenedChanged}"
        @vaadin-overlay-open="${this._onOverlayOpen}"
      >
        <slot name="overlay"></slot>
      </vaadin-select-overlay>

      <slot name="tooltip"></slot>
      <div class="sr-only">
        <slot name="sr-label"></slot>
      </div>
    `}_onOpenedChanged(e){this.opened=e.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:X()})}};x(B3);var M4=t=>class extends D1(K(t)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",C=>this._onClearButtonMouseDown(C)),this.clearElement.addEventListener("click",C=>this._onClearButtonClick(C)))}_onClearButtonClick(C){C.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(C){this._shouldKeepFocusOnClearMousedown()&&C.preventDefault(),G1||this.inputElement.focus()}_onEscape(C){super._onEscape(C),this.clearButtonVisible&&this.value&&!this.readonly&&(C.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return E1(this.inputElement)}};var Y9=t=>class extends n1(Y2(D1(t))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(C=>this[C]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(C){return C.some(H=>this.__isValidConstraint(H))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(C,...H){if(!C)return;let V=this._hasValidConstraints(H),r=this.__previousHasConstraints&&!V;(this._hasValue||this.invalid)&&V?this._requestValidation():r&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=V}_onChange(C){C.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:C},bubbles:C.bubbles,cancelable:C.cancelable}))}__isValidConstraint(C){return!!C||C===0}},n4=O(Y9);var s4=t=>class extends j2(M1(n4(N1(M4(K(t)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let C=this.localName;return[`
          /* Needed for Safari, where ::slotted(...)::placeholder does not work */
          ${C} > :is(input[slot='input'], textarea[slot='textarea'])::placeholder {
            font: inherit;
            color: inherit;
          }

          /* Override built-in autofill styles */
          ${C} > input[slot='input']:autofill {
            -webkit-text-fill-color: var(--vaadin-input-field-autofill-color, black) !important;
            background-clip: text !important;
          }

          ${C}:has(> input[slot='input']:autofill)::part(input-field) {
            --vaadin-input-field-background: var(--vaadin-input-field-autofill-background, lightyellow) !important;
            --vaadin-input-field-value-color: var(--vaadin-input-field-autofill-color, black) !important;
            --vaadin-input-field-button-text-color: var(--vaadin-input-field-autofill-color, black) !important;
          }
        `]}_onFocus(C){super._onFocus(C),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(C){super._addInputListeners(C),C.addEventListener("paste",this._boundOnPaste),C.addEventListener("drop",this._boundOnDrop),C.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(C){super._removeInputListeners(C),C.removeEventListener("paste",this._boundOnPaste),C.removeEventListener("drop",this._boundOnDrop),C.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(C){super._onKeyDown(C),this.allowedCharPattern&&!this.__shouldAcceptKey(C)&&C.target===this.inputElement&&(C.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=h.debounce(this._preventInputDebouncer,P.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(C){return C.metaKey||C.ctrlKey||!C.key||C.key.length!==1||this.__allowedCharRegExp.test(C.key)}_onPaste(C){if(this.allowedCharPattern){let H=C.clipboardData.getData("text");this.__allowedTextRegExp.test(H)||(C.preventDefault(),this._markInputPrevented())}}_onDrop(C){if(this.allowedCharPattern){let H=C.dataTransfer.getData("text");this.__allowedTextRegExp.test(H)||(C.preventDefault(),this._markInputPrevented())}}_onBeforeInput(C){this.allowedCharPattern&&C.data&&!this.__allowedTextRegExp.test(C.data)&&(C.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(C){if(C)try{this.__allowedCharRegExp=new RegExp(`^${C}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${C}*$`,"u")}catch(H){console.error(H)}}};var d4=t=>class extends s4(t){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(C){super._inputElementChanged(C),C&&(C.value&&C.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),C.value=""),this.value&&(C.value=this.value))}_setFocused(C){super._setFocused(C),!C&&document.hasFocus()&&this._requestValidation()}_onInput(C){super._onInput(C),this.invalid&&this._requestValidation()}_valueChanged(C,H){super._valueChanged(C,H),H!==void 0&&this.invalid&&this._requestValidation()}};var l4=t=>class extends d4(t){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new z1(this,C=>{this._setInputElement(C),this._setFocusElement(C),this.stateTarget=C,this.ariaTarget=C})),this.addController(new W1(this.inputElement,this._labelController))}};var F3=class extends l4(g(T(f(S(c))))){static get is(){return"vaadin-text-field"}static get styles(){return[A5]}render(){return n`
      <div class="vaadin-field-container">
        <div part="label">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true" @click="${this.focus}"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          theme="${r1(this._theme)}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="input"></slot>
          ${this._renderSuffix()}
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
        <slot name="tooltip"></slot>
      </div>
    `}ready(){super.ready(),this._tooltipController=new I(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return n`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};x(F3);var A={},A4={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},Z=(t,e={})=>{let C=A.catalog?.[t]||t;for(let[H,V]of Object.entries(e))C=C.replaceAll(`{${H}}`,String(V));return C},p4=new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host"]),m4=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","deleted_devices_delete","deleted_devices_confirm","deleted_devices_revert"]),J9=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function A1(t){let e=String(t||"").trim();return!!e&&e!=="unknown"}function C6(t,e){let C=t.currentTarget,H=C.checked;return C.checked=!!e,H}function e6(t){return t.startsWith("@@")?"hunk":t.startsWith("+++")||t.startsWith("---")?"meta":t.startsWith("+")?"add":t.startsWith("-")?"del":t.startsWith("diff --git")?"meta":"ctx"}function H6(t,e){let C=0,H=Math.min(t.length,e.length);for(;C<H&&t[C]===e[C];)C+=1;let V=0,r=Math.min(t.length,e.length)-C;for(;V<r&&t[t.length-V-1]===e[e.length-V-1];)V+=1;return[[C,t.length-V],[C,e.length-V]]}var x4=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function V6(t){let e=Number.parseInt(t.slice(2),16);if(e>=55296&&e<=57343)return null;try{return String.fromCodePoint(e)}catch{return null}}function t6(t,e){let[C,H]=e;for(let V of t.matchAll(x4))V.index<H&&C<V.index+V[0].length&&(C=Math.min(C,V.index),H=Math.max(H,V.index+V[0].length));return[C,H]}function p2(t){let e=[],C=0;for(let H of t.matchAll(x4)){H.index>C&&e.push(t.slice(C,H.index));let V=V6(H[0]);e.push(V?n`<span class="unicode-escape" title=${V} data-unicode-char=${V}>${H[0]}</span>`:H[0]),C=H.index+H[0].length}return C<t.length&&e.push(t.slice(C)),e}function r6(t,e){let[C,H]=t6(t,e);return C>=H?p2(t):[...p2(t.slice(0,C)),n`<span class="diff-changed">${p2(t.slice(C,H))}</span>`,...p2(t.slice(H))]}function A2(t,e=null){let C=e6(t),H={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[C],V=e&&(C==="add"||C==="del")?[t.slice(0,1),...r6(t.slice(1),e)]:p2(t||" ");return n`<span class=${`line ${C} diff-line ${H}`}>${V}</span>`}function L6(t){let e=String(t||"").split(`
`),C=[],H=0;for(;H<e.length;){let V=[],r=[],L=H;for(;L<e.length&&e[L].startsWith("-")&&!e[L].startsWith("---");)V.push(e[L]),L+=1;for(;L<e.length&&e[L].startsWith("+")&&!e[L].startsWith("+++");)r.push(e[L]),L+=1;if(V.length||r.length){let i=Math.min(V.length,r.length);for(let o=0;o<i;o+=1){let[a,M]=H6(V[o].slice(1),r[o].slice(1));C.push(A2(V[o],a)),C.push(A2(r[o],M))}for(let o of V.slice(i))C.push(A2(o));for(let o of r.slice(i))C.push(A2(o));H=L}else C.push(A2(e[H])),H+=1}return C}function i6(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let t=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(t);else for(let C=0;C<t.length;C+=1)t[C]=Math.floor(Math.random()*256);t[6]=t[6]&15|64,t[8]=t[8]&63|128;let e=Array.from(t,C=>C.toString(16).padStart(2,"0")).join("");return`${e.slice(0,8)}-${e.slice(8,12)}-${e.slice(12,16)}-${e.slice(16,20)}-${e.slice(20)}`}function Y(){let t=new URL(window.location.href);if(!t.pathname.endsWith("/")){let e=t.pathname.lastIndexOf("/"),C=t.pathname.slice(e+1);t.pathname=C&&!C.includes(".")?`${t.pathname}/`:t.pathname.slice(0,e+1)}return t}function o6(){let t=new URL("ws",Y());return t.protocol=window.location.protocol==="https:"?"wss:":"ws:",t.href}var D3=class extends c{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=p`
    :host {
      display: inline-flex; flex: none; font-family: var(--ha-font, system-ui, sans-serif);
      --status-color: var(--ha-success, #43a047);
      --status-background-tint: 14%; --status-border-tint: 30%;
    }
    :host([severity="error"]) { --status-color: var(--ha-error, #db4437); }
    :host([severity="running"]), :host([severity="conflicts"]) { --status-color: var(--ha-info, #039be5); }
    :host([severity="warning"]), :host([severity="pending"]), :host([severity="pending decision"]),
    :host([severity="interrupted"]), :host([severity="transport"]) { --status-color: var(--ha-warning, #f9ab00); }
    :host([severity="neutral"]), :host([severity="version"]) { --status-color: var(--ha-muted, #6b7280); }
    :host([severity="version"]) { --status-background-tint: 10%; --status-border-tint: 28%; }
    vaadin-badge {
      height: auto; min-width: 0; margin: 0; text-transform: uppercase;
      --vaadin-badge-padding: 6px 12px;
      --vaadin-badge-font-size: .8rem;
      --vaadin-badge-font-weight: 400;
      --vaadin-badge-font-family: inherit;
      --vaadin-badge-line-height: normal;
      --vaadin-badge-border-radius: 999px;
      --vaadin-badge-border-width: 1px;
      --vaadin-badge-background: color-mix(in srgb, var(--status-color) var(--status-background-tint), transparent);
      --vaadin-badge-border-color: color-mix(in srgb, var(--status-color) var(--status-border-tint), transparent);
      --vaadin-badge-text-color: var(--status-color);
    }
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return n`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||l}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",D3);var $3=class extends c{static properties={lines:{type:Array},status:{type:String},operation:{type:Object},journal:{type:Array},applyOutcome:{attribute:!1},lineContext:{type:String},writeWarnings:{attribute:!1},connection:{type:String},csrf:{type:String},supervisorLines:{state:!0},logNotice:{state:!0},logsEnabled:{state:!0},logLoading:{state:!0}};static styles=p`
    :host { display: contents; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; }
  `;constructor(){super(),this.lines=[],this.status="idle",this.supervisorLines=[],this.logNotice="",this.logsEnabled=!1,this.logLoading=!1,this.logEpoch=0,this.seenLogIds=new Set,this.logEntries=[],this.seenEntries=new Set,this.historicalWarnings=new Set}appendEntry(e){this.seenEntries.has(e.key)||(this.seenEntries.add(e.key),this.logEntries.push(e))}willUpdate(){let e=this.writeWarnings||[];!this.writeBaselineSeen&&Array.isArray(this.writeWarnings)&&(this.historicalWarnings=new Set(e.filter(r=>!r.active).map(r=>r.operation_id)),this.writeBaselineSeen=!0);let C=this.operation?.operation_id||this.applyOutcome?.command_id,H=(this.journal||[]).map(r=>({key:JSON.stringify(["phase",C,r.at,r.phase]),at:r.at,text:`${r.at} Apply: ${r.phase.replaceAll("_"," ")}`}));for(let r of e)this.historicalWarnings.has(r.operation_id)||H.push({key:JSON.stringify(["write",r.operation_id]),at:r.at,warning:r});H.sort((r,L)=>r.at.localeCompare(L.at));for(let r of H)this.appendEntry(r);let V=this.applyOutcome;V?.message&&this.appendEntry({key:JSON.stringify(["outcome",V.command_id,V.message]),text:V.message});for(let[r,L]of this.lines.entries())L&&this.appendEntry({key:JSON.stringify(["plain",this.lineContext,r,L]),text:L})}writeWarning(e){let C=e.policy==="restore"?"restore the selected files in":"apply the reviewed changes to";return n`<span data-testid="native-live-write-warning" data-operation-id=${e.operation_id}>${e.at} HA Ops is about to ${C} your live Home Assistant configuration. These changes may interrupt access. If you lose access, see <a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">I’m locked out!</a></span>`}render(){return n`${this.operation?n`<vaadin-button data-testid="load-supervisor-logs" ?disabled=${!["connected","http"].includes(this.connection)||this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled?"Stop refreshing Supervisor Logs":"Load relevant Supervisor Logs"}</vaadin-button>`:l}
      ${this.logNotice?n`<p role="status">${this.logNotice}</p>`:l}
      <pre data-testid="operation-log" aria-label="Operation log">${this.logEntries.map((e,C)=>n`${C?`
`:""}${e.warning?this.writeWarning(e.warning):e.text}`)}</pre>`}stopRelevantLogs(){this.logsEnabled=!1,this.logEpoch++,clearTimeout(this.logTimer),this.logController?.abort(),this.logController=null,this.logLoading=!1}disconnectedCallback(){this.stopRelevantLogs(),super.disconnectedCallback?.()}toggleRelevantLogs(){if(!(!this.operation||!["connected","http"].includes(this.connection)||this.logLoading)){if(this.logsEnabled){this.stopRelevantLogs();return}this.logsEnabled=!0,this.fetchRelevantLogs()}}async fetchRelevantLogs(){if(!this.logsEnabled||this.logLoading||!this.operation||!["connected","http"].includes(this.connection))return;let e=this.operation.operation_id,C=this.logEpoch;this.logLoading=!0;let H=new AbortController;this.logController=H;let V=setTimeout(()=>H.abort(),12e3);try{let r=await fetch(new URL("native-apply-logs",Y()),{method:"POST",headers:{"Content-Type":"application/json",...window.haOpsDirect?{"X-CSRF-Token":this.csrf||""}:{}},body:JSON.stringify({operation_id:e}),signal:H.signal}),L=await r.json();if(C!==this.logEpoch||e!==this.operation?.operation_id||!this.logsEnabled||!["connected","http"].includes(this.connection))return;if([401,403].includes(r.status)){this.stopRelevantLogs(),this.logNotice="Supervisor log refresh stopped. Reopen protected authorization before loading logs again.";return}if(!r.ok||!L.ok)throw Error("Relevant timestamped Supervisor logs are unavailable.");for(let a of L.lines||[])this.seenLogIds.has(a.id)||(this.seenLogIds.add(a.id),this.appendEntry({key:JSON.stringify(["supervisor",e,a.id]),text:String(a.text),supervisor:!0}));let i=this.logEntries.filter(a=>a.supervisor).slice(-500);for(;i.map(a=>a.text).join(`
`).length>65536;)i.shift();let o=new Set(i);this.logEntries=this.logEntries.filter(a=>!a.supervisor||o.has(a)?!0:(this.seenEntries.delete(a.key),!1)),this.supervisorLines=i.map(a=>a.text),this.seenLogIds.size>2e3?(this.seenLogIds=new Set((L.lines||[]).map(a=>a.id)),this.logNotice="Bounded display history; earlier entries may be omitted."):this.logNotice=[L.interval,L.warning].filter(Boolean).join(" ")}catch{C===this.logEpoch&&this.logsEnabled&&(this.logNotice="Relevant timestamped Supervisor logs are unavailable; local progress is preserved.")}finally{clearTimeout(V),C===this.logEpoch&&(this.logLoading=!1,this.logController=null,this.logsEnabled&&(this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5e3)))}}firstUpdated(){let e=this.renderRoot.querySelector("pre"),C=null;try{C=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{e.scrollTop=C?.sticky===!1?Math.min(C.scrollTop||0,e.scrollHeight-e.clientHeight):e.scrollHeight}),e.addEventListener("scroll",()=>{let H=e.scrollHeight-e.scrollTop-e.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:H,scrollTop:e.scrollTop}))},{passive:!0})}updated(e){e?.has("operation")&&e.get("operation")?.operation_id!==this.operation?.operation_id&&(this.stopRelevantLogs(),this.supervisorLines=[],this.seenLogIds=new Set,this.logNotice=""),(!this.operation||!["connected","http"].includes(this.connection))&&this.stopRelevantLogs();let C=this.renderRoot.querySelector("pre"),H=null;try{H=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!H||H.sticky!==!1)&&requestAnimationFrame(()=>{C.scrollTop=C.scrollHeight})}};customElements.define("ha-ops-log",$3);var Kn=p`
    vaadin-button[disabled] {
      background: #e5e7eb;
      color: #6b7280;
      border: 1px solid #d1d5db;
      opacity: 1;
      cursor: default;
      --vaadin-button-background: #e5e7eb;
      --vaadin-button-text-color: #6b7280;
      --vaadin-button-border-color: #d1d5db;
    }
    vaadin-button[disabled]::part(label) { color: #6b7280; }
`;function a6(t,e){let C=new Set(["accepted","running","failed_unknown"]);return Object.values(t.command_records||{}).some(H=>e.includes(H.command)&&C.has(H.status))}function c4(t,e,C=null){let H=u=>typeof u=="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(u),V=t?.command_records||{},r=t?.active_operation?.command==="native_apply"?t.active_operation.command_id:e?.apply_operation?.operation_id,L=r||e?.apply_status?.command_id;if(C&&L&&L!==C.ownerId)return null;let i=C?.ownerId||r||e?.apply_status?.command_id;if(!H(i))return null;let o=C?.id;if(!o){let u=Object.entries(V).filter(([b,v])=>H(b)&&v?.command_id===b&&v.command==="native_rollback_apply"&&v.recovery_owner===i&&Number.isFinite(Date.parse(v.accepted_at)));u.sort(([b,v],[Q,N])=>Date.parse(N.accepted_at)-Date.parse(v.accepted_at)||Q.localeCompare(b)),o=u[0]?.[0]}if(!H(o))return null;let a=(u,b,v=!1)=>({commandId:o,ownerId:i,kind:u,message:b,settled:v,revision:t?.state_revision}),M=()=>a("unknown","Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."),s=V[o],d=V[i];return!s||s.command_id!==o||s.command!=="native_rollback_apply"||s.recovery_owner!==i||!d||d.command_id!==i||d.command!=="native_apply"?M():["accepted","running"].includes(s.status)?a("running","Roll Back is running. Checking the stored outcome; the request is not repeated."):s.status!=="terminal"||typeof s.result?.ok!="boolean"||typeof s.result.message!="string"||!s.result.message.trim()?M():s.result.ok===!1?s.result.original_resolution_durable===!0?d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?M():a("interrupted",`${s.result.message} Stored Apply outcome: ${d.result.message}`,!0):a("failed",s.result.message,!0):d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?M():a("completed",d.result.message,!0)}function u4(t,e="last_deleted_devices"){let C=Number(t[`${e}_device_count`]||0),H=Number(t[`${e}_entity_count`]||0);return C&&H?A.deletedDevicesAndEntitiesLabel:H?A.deletedEntitiesLabel:A.deletedDevicesLabel}function v4(t){return!!(t.deleted_devices_pending_confirmation&&t.deleted_devices_rollback_path)||(t.deleted_devices_pending_diff="",t.deleted_devices_pending_diff_error=""),t}function M6(t){if(!t?.length)return n`<p>${A.noDeletedDevices}</p>`;let e={area:["area",A.area,L=>L.area||""],id:["id",A.id,L=>L.id||""],"entity-id":["entity-id",A.entityId,L=>L.entity_id||""],name:["name",A.name,L=>L.recovered_name||""],device:["device","Manufacturer and Model",L=>{let i=[L.recovered_model,L.recovered_model_id].filter(Boolean).join(" / ");return[L.recovered_manufacturer,i].filter(Boolean).join(`
`)}],identifiers:["identifiers",A.identifiers,L=>(L.recovered_identifiers||[]).slice(0,3).map(i=>Array.isArray(i)?i.join(":"):String(i)).join(", ")],"original-name":["original-name",A.originalName,L=>L.original_name||""],source:["source",A.source,L=>[String(L.source_commit||"").slice(0,12),L.source_path].filter(Boolean).join(" ")]},C=["id","original-name","area","device"],H=["identifiers","name","entity-id","source"],V=(L,i)=>L.map(o=>{let[a,M]=e[o];return n`<div class=${`deleted-device-header-cell deleted-device-cell-${i} deleted-device-col-${o}`}>${M}</div>`}),r=(L,i,o)=>L.map(a=>{let[M,s,d]=e[a],u=String(d(i));return n`<div class=${`deleted-device-cell deleted-device-cell-${o} deleted-device-cell-${a} deleted-device-col-${a}`}>
          ${["id","entity-id","identifiers","source"].includes(a)?n`<code>${u}</code>`:u}
        </div>`});return n`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${V(C,"primary")}
          ${V(H,"secondary")}
        </div>
        ${t.map(L=>n`<div class="deleted-device-row">
          ${r(C,L,"primary")}
          ${r(H,L,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function n6(t){return t?.entity_id||t?.name||t?.id||""}function I3(t,e){return e?.length?n`<p class="deleted-entity-label">${t}</p><ul>${e.map(C=>n`<li>${n6(C)}</li>`)}</ul>`:l}function h4(t){if(!t||typeof t!="object")return n`<p>${A.noDeletedDevices}</p>`;let e=t.device_groups||[],C=t.orphan_entity_groups||[];return!e.length&&!C.length?n`<p>${A.noDeletedDevices}</p>`:n`
    <div class="deleted-devices-tree">
      ${(t.warnings||[]).map(H=>n`<p class="action-hint">${H}</p>`)}
      ${e.map(H=>{let V=H.device||{},r=H.counts||{},L=[V.manufacturer,V.model,V.model_id].filter(Boolean).join(" / "),i=[V.label||V.id||A.deletedDevicesLabel,L,V.area].filter(Boolean).join(" \xB7 "),o=Number(r.deleted_entities||0),a=Number(r.active_entities||0),M=[(A.deletedDeviceGroupRemoveCount||"{deleted} entities to remove").replace("{deleted}",String(o))];a>0&&M.push((A.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(a)));let s=M.join(", "),d=[String(V.source_commit||"").slice(0,12),V.source_path].filter(Boolean).join(" "),u=(V.identifiers||[]).slice(0,3).map(v=>Array.isArray(v)?v.join(":"):String(v)).join(", "),b=H.presentation_reason||{};return n`
          <vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">
              <div class="deleted-device-summary-row">
                <span class="deleted-device-summary-left">
                  <span class="deleted-device-summary-main">${i}</span>
                  <span class="deleted-device-summary-meta">${s}</span>
                </span>
                ${u?n`<code class="deleted-device-summary-identifier">${u}</code>`:l}
              </div>
            </vaadin-details-summary>
            ${d?n`<p><small>${d}</small></p>`:l}
            ${b.kind==="previous_zigbee2mqtt_app"?n`<p class="action-hint">${(A.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",b.old_slug||"").replace("{current_slug}",b.current_slug||"")}</p>`:l}
            ${I3(A.entitiesToRemoveLabel||"Entities to remove",H.deleted_entities||[])}
            ${I3(A.activeEntitiesLabel||"Active entities",H.active_entities||[])}
          </vaadin-details>
        `})}
      ${C.map(H=>n`
        <vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">
            <span class="deleted-device-summary-main">${H.label||A.deletedEntitiesLabel}</span>
          </vaadin-details-summary>
          ${I3(A.entitiesToRemoveLabel||"Entities to remove",H.deleted_entities||[])}
        </vaadin-details>
      `)}
    </div>
  `}var N3=class extends c{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=p`
    :host { display: block; min-width: 0; max-width: 100%; margin-top: .85rem; }
    vaadin-details { border: 1px solid var(--ha-ops-border, #d0d7de); border-radius: 8px; overflow: hidden; min-width: 0; max-width: 100%; }
    vaadin-details::part(content) { min-width: 0; max-width: 100%; overflow: hidden; }
    vaadin-details-summary { width: 100%; }
    pre { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin: 0; padding: .75rem; overflow-x: auto; overflow-y: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-top: 1px solid var(--ha-ops-border, #d0d7de); background: var(--ha-ops-code-bg, #f6f8fa); }
    .line { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ha-ops-code-text, #24292f); }
    .diff-add { color: var(--ha-ops-diff-add-text, #116329); background: var(--ha-ops-diff-add-bg, #dafbe1); }
    .diff-del { color: var(--ha-ops-diff-del-text, #82071e); background: var(--ha-ops-diff-del-bg, #ffebe9); }
    .diff-hunk { color: var(--ha-ops-diff-hunk-text, #0550ae); background: var(--ha-ops-diff-hunk-bg, #ddf4ff); }
    .diff-file, .diff-context { background: transparent; }
    [role="status"] { padding: .75rem; color: var(--ha-ops-muted-text, #57606a); }
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return n`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${A.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?n`<pre aria-label=${A.conflictDiffTitle||"Conflict diff"}>${L6(this.diff)}</pre>`:n`<div role="status">${this.diffState==="error"?this.diff:A.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(e){let C=!!e.detail.value;if(this.opened=C,!(!C||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let H=await fetch("pending-deleted-devices-diff-get"),V=await H.json();if(!H.ok||!V.ok)throw new Error(V.message||"Raw diff unavailable");this.diff=V.diff||"",this.diffState="loaded"}catch(H){this.diff=H.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",N3);function s6(t,e,C){return t?.length?n`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${A.deleteLabel}></th>
          <th>${A.identifiers}</th>
          <th>${A.name}</th>
          <th>${A.manufacturerModel}</th>
          <th>${A.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${t.map(H=>n`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${A.deleteLabel} ${H.name||H.identity||""}`}
                .checked=${!!H.selected} ?disabled=${e}
                @change=${V=>{let r=C6(V,H.selected);C(H.identity,r)}}></vaadin-checkbox>
            </td>
            <td><code>${String(H.identifiers||"")}</code></td>
            <td>${H.name||""}</td>
            <td>${[H.manufacturer,H.model].filter(Boolean).join(" | ")}</td>
            <td><pre>${(H.retained_topics||[]).join(`
`)}</pre></td>
          </tr>`)}
        </tbody>
      </table>
    </div>
  `:n`<p>${A.noRetainedDevices}</p>`}var z3=class extends c{static properties={refreshState:{attribute:!1},rollbackReceipt:{attribute:!1},recoveryConfirm:{state:!0},recoveryTick:{state:!0},history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},scopeAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},mode:{type:String},scopeDirty:{type:Boolean},draftChanged:{attribute:!1},treeErrors:{state:!0},openFiles:{state:!0},fileDetails:{state:!0},unwrappedFiles:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=p`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
    h2 { margin-top:0; } code, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; background:var(--ha-code-bg, #f4f6f8); color:var(--ha-text, #111827); padding:12px; overflow:auto; max-height:480px; }
    :host([mode="changes"]:not([shown])) { display:none; }
    .file-row { border-top:1px solid var(--ha-border, #d7dce0); display:grid; grid-template-columns:auto minmax(0,1fr); gap:8px; align-items:start; padding-block:4px; }
    .file-row > vaadin-checkbox { margin-top:5px; }
    .file-row vaadin-details { min-width:0; }
    .file-row vaadin-details-summary { overflow-wrap:anywhere; }
    .file-kind { color:var(--ha-muted, #56616b); padding-inline-start:6px; }
    .file-detail.unwrap pre { white-space:pre; overflow-wrap:normal; }
    vaadin-grid { height:min(480px,55vh); }
    vaadin-grid-tree-toggle { overflow-wrap:anywhere; white-space:normal; }
    .tree-icon { width:20px; height:20px; margin-inline-end:5px; vertical-align:middle; fill:currentColor; }
    .tree-reason { overflow-wrap:anywhere; white-space:normal; }
    .intraline .added { background:color-mix(in srgb, var(--ha-success, #43a047) 25%, transparent); text-decoration:underline; }
    .intraline .removed { background:color-mix(in srgb, var(--ha-error, #db4437) 22%, transparent); text-decoration:line-through; }
    .fragment-key { font-size:.9em; } .hunk-label { display:block; color:var(--ha-muted, #56616b); }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; } .folder { margin:8px 0; } .children { margin-left:20px; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; } .error { color:#a52222; } .muted { color:var(--ha-muted, #56616b); } dl { margin:8px 0; }
  `;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.scopeAck=!1,this.saveConfirmOpen=!1,this.saveMessage="",this.mode="changes",this.scopeDirty=!1,this.treeErrors=new Map,this.treeEpoch=0,this.treeQueue=Promise.resolve()}get result(){return this._result}set result(e){let C=this._result;if(this._result=e,C!==e){this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1;for(let H of this.fileDetails?.values()||[])H.request?.controller?.abort();this.selectedFiles=new Set,this.openFiles=new Set,this.fileDetails=new Map,this.unwrappedFiles=new Set,this.detailQueue=Promise.resolve(),this.requestUpdate?.("result",C)}}invalidateReview(){this.displayEpoch++,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1}invalidateResult(){this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.invalidateResult(),this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now(),this.config?.apply_operation?.lifecycle&&this.refreshRecoveryStatus()},1e3)}async refreshRecoveryStatus(){if(!(this.recoveryRefreshing||!["connected","http"].includes(this.connection))&&!(this.lastRecoveryRefresh&&performance.now()-this.lastRecoveryRefresh<3e3)){this.lastRecoveryRefresh=performance.now(),this.recoveryRefreshing=!0;try{await this.refreshState?.()}finally{this.recoveryRefreshing=!1}}}recoveryRemaining(e){let C=e?.recovery_status?.remaining??300;return Math.max(0,C-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived||performance.now()))/1e3))}recoveryDeadline(e){let C=new Date(e?.lifecycle?.deadline*1e3);return Number.isFinite(C.getTime())?C.toISOString():"unavailable"}disconnectedCallback(){this.recoveryAction=null,clearInterval(this.recoveryTimer),this.recoveryConfirm=null,this.invalidateResult(),this.resetTreeReads(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(e,C,H){let V=this.result?.patches?.some(L=>L.path===e);if(this.fileChoiceBlocked()||!V){H&&(H.checked=this.selectedFiles.has(e));return}let r=new Set(this.selectedFiles);C?r.add(e):r.delete(e),this.selectedFiles=r,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,H&&(H.checked=r.has(e))}metadataText(e){let C=H=>H?`UID ${H.uid}, GID ${H.gid}, mode ${H.mode}`:"unavailable";return`before ${C(e?.before)} \u2192 ${e?.after?C(e.after):e?.deleted?"deleted":"unavailable"}`}fileRows(){return(this.result?.patches||[]).map(({path:e,kind:C})=>{let H=this.fileDetails.get(e);return n`<section class="file-row" data-file-path=${e}>
        <vaadin-checkbox aria-label=${`Include preview file ${e}`} .checked=${C2(this.selectedFiles.has(e))} ?disabled=${this.fileChoiceBlocked()}
          @change=${V=>this.toggleFile(e,V.target.checked,V.target)}></vaadin-checkbox>
        <vaadin-details .opened=${C2(this.openFiles.has(e))} @opened-changed=${V=>this.expandFile(e,V.detail.value)}>
          <vaadin-details-summary slot="summary"><code>${e}</code> <span class="file-kind">${{added:"Added",deleted:"Deleted",modified:"Modified",metadata:"Metadata"}[C]||""}</span></vaadin-details-summary>
          ${H?.file?this.fileDetailTemplate(H.file):H?.error?n`<p role="alert">${H.error}</p>
            <vaadin-button @click=${()=>this.loadFile(e,!0)}>Retry diff</vaadin-button>`:this.openFiles.has(e)?n`<p role="status">Loading diff…</p>`:l}
        </vaadin-details>
      </section>`})}fileDetailTemplate(e){let C=this.unwrappedFiles.has(e.path);return n`<div class=${C?"file-detail unwrap":"file-detail"}>
      <vaadin-button theme="small" @click=${()=>this.wrapFile(e.path,C)}>${C?"Wrap Lines":"Unwrap Lines"}</vaadin-button>
      <p>${this.metadataText(e.metadata)}</p>
      <vaadin-details><vaadin-details-summary slot="summary">Associated parent metadata (observation only)</vaadin-details-summary>
        ${(e.parents||[]).map(H=>n`<p><code>${H.path}</code>: ${this.metadataText(H)}</p>`)}
      </vaadin-details>
      <p class="muted">${e.intraline?.reason||"Intraline display unavailable; inspect raw Git patch."}</p>
      ${e.intraline?.status==="available"?n`<p class="fragment-key">Git fragments: <ins>added</ins>, <del>removed</del>. Background and decoration also mark whitespace changes.</p>
        <pre class="intraline" aria-label="Git intraline fragments">${e.intraline.hunks.map(H=>n`<span class="hunk-label">${H.label}</span>${H.runs.map(V=>V.kind==="added"?n`<ins class="added" aria-label="Added text">${V.text}</ins>`:V.kind==="removed"?n`<del class="removed" aria-label="Removed text">${V.text}</del>`:V.text)}`)}</pre>`:l}
      <vaadin-details class="raw-file-patch"><vaadin-details-summary slot="summary">Raw Git patch: ${e.path}</vaadin-details-summary><pre class=${C?"unwrap":""}>${e.patch||"No content patch."}</pre></vaadin-details>
    </div>`}expandFile(e,C){if(!this.result||this.openFiles.has(e)===C)return;let H=new Set(this.openFiles);C?H.add(e):H.delete(e),this.openFiles=H,C?this.loadFile(e):this.cancelFile(e)}expandAllFiles(e){let C=this.result.patches.map(H=>H.path);if(this.openFiles=new Set(e?C:[]),e)for(let H of C)this.loadFile(H);else for(let H of C)this.cancelFile(H)}selectAllFiles(e){this.fileChoiceBlocked()||(this.selectedFiles=new Set(e?this.result.patches.map(C=>C.path):[]),this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1)}wrapFile(e,C){let H=new Set(this.unwrappedFiles);C?H.delete(e):H.add(e),this.unwrappedFiles=H}cancelFile(e){let C=this.fileDetails.get(e)?.request;if(!C)return;C.controller?.abort();let H=new Map(this.fileDetails);H.delete(e),this.fileDetails=H}async readNativeJson(e,C,H){let{signal:V}=C,r,L=new Promise((o,a)=>{r=()=>a(Error(H))});V.addEventListener("abort",r,{once:!0});let i=setTimeout(()=>C.abort(),12e3);try{let o=(async()=>{let a=await fetch(e,{cache:"no-store",signal:V}),M=await a.json();if(!a.ok||!M.ok)throw Error(M.message||H);return M})();return await Promise.race([o,L])}finally{clearTimeout(i),V.removeEventListener("abort",r)}}loadFile(e,C=!1){let H=this.result,V=this.fileDetails.get(e);if(!H?.ticket||V&&(!C||!V.error))return;let r={};this.fileDetails=new Map(this.fileDetails).set(e,{request:r});let L=()=>this.result===H&&this.fileDetails.get(e)?.request===r;this.detailQueue=this.detailQueue.then(async()=>{if(!L()||!this.openFiles.has(e))return;r.controller=new AbortController;let i=new URL("native-preview-file",Y());i.search=new URLSearchParams({ticket:H.ticket,direction:H.intent,path:e});let o;try{let a=await this.readNativeJson(i,r.controller,"Diff request timed out. Retry this file.");if(a.ticket!==H.ticket||a.intent!==H.intent||a.file?.path!==e)throw Error("The diff no longer matches this Preview. Run a fresh Preview.");o={file:a.file}}catch(a){o={error:a.message}}L()&&(this.fileDetails=new Map(this.fileDetails).set(e,o))})}updated(e){if(this.mode==="changes"&&this.toggleAttribute?.("shown",!!(this.result||this.error||this.pending||this.config?.apply_operation||this.config?.save_operation||this.applyMessage||this.saveMessage||this.rollbackReceipt)),this.mode==="structure"&&e.has("treeErrors")&&this.renderRoot.querySelector("vaadin-grid")?.requestContentUpdate(),e.has("scopeDirty")&&this.scopeDirty&&this.invalidateResult(),e.has("rollbackReceipt")&&this.showRollbackReceipt(),e.has("backendVersion")&&e.get("backendVersion")!==this.backendVersion&&this.invalidateResult(),e.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.saveConfirmOpen=!1,this.applyConfirmOpen=!1),e.has("config")&&this.config){this.recoveryReceived=performance.now(),e.get("config")?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id&&(this.recoveryConfirm=null),!this.config.apply_operation&&this.config.apply_status&&!this.rollbackReceipt&&(this.applyMessage=this.config.apply_status.message?`Recorded Apply outcome: ${this.config.apply_status.message}`:""),e.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let C=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);C!==this.readinessKey&&(this.readinessKey=C,this.invalidateResult());let H=JSON.stringify(this.config.selection);H!==this.selectionKey&&(this.selectionKey=H,this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.setDraftDirty(!1),this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.invalidateResult())}e.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateResult(),this.confirmOpen=!1)}provideTree=(e,C)=>{let H=this.treeEpoch;this.treeQueue=this.treeQueue.then(()=>{if(H===this.treeEpoch)return this.loadTreePage(e,C,H)})};async loadTreePage({parentItem:e,page:C,pageSize:H},V,r){let L=e?.path||"",i,o,a,M=new AbortController;this.treeRead=M;try{let s=new URL("native-tree",Y());L&&s.searchParams.set("path",L),s.searchParams.set("page",String(C)),s.searchParams.set("page_size",String(H));let d=await this.readNativeJson(s,M,"Folder request timed out. Refresh the tree to retry.");if(!Array.isArray(d.items)||!Number.isInteger(d.size))throw Error("Cannot load this folder.");({items:i,size:o}=d)}catch(s){i=[],o=C*H,a=s.message}finally{this.treeRead===M&&(this.treeRead=null)}r===this.treeEpoch&&(a&&(this.treeErrors=new Map(this.treeErrors).set(L,a)),V(i,o))}refreshTree(){this.resetTreeReads(),this.treeErrors=new Map,this.renderRoot.querySelector("vaadin-grid")?.clearCache()}resetTreeReads(){this.treeEpoch++,this.treeRead?.abort(),this.treeRead=null,this.treeQueue=Promise.resolve()}setDraftDirty(e){this.dirty=e,this.draftChanged?.(e)}folderSelected(e,C=this.draft){let H=!1,V=-1;for(let[r,L]of[[!0,C.include],[!1,C.exclude]])for(let i of L)(e===i||e.startsWith(i+"/"))&&i.length>V&&(H=r,V=i.length);return H}folderState(e){let C=this.folderSelected(e),H=[...this.draft.include,...this.draft.exclude].some(V=>V.startsWith(e+"/")&&this.folderSelected(V)!==C);return{checked:C,indeterminate:H}}toggleFolder(e,C){let H=r=>r!==e&&!r.startsWith(e+"/"),V={include:this.draft.include.filter(H),exclude:this.draft.exclude.filter(H)};this.folderSelected(e,V)!==C&&V[C?"include":"exclude"].push(e),V.include.sort(),V.exclude.sort(),this.draft=V,this.setDraftDirty(!0),this.invalidateResult()}async act(e,C={}){if(this.pending||this.blocked)return;this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let H=this.displayEpoch;try{let V=await this.runCommand(e,e==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude}:C);V?.native_result&&e==="native_preview"&&H===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=V.native_result),e==="native_confirm_selection"&&this.setDraftDirty(!1)}catch(V){this.error=V.message}finally{this.pending=!1}}setSaveAcknowledgement(e,C,H){let V=e==="parents"?"parentsAck":"scopeAck";if(this.blocked||this.pending||!this.saveReview||!["connected","http"].includes(this.connection)){H&&(H.checked=this[V]);return}this[V]=!!C,H&&(H.checked=this[V])}nativeSaveMessage(e){if(e?.native_result?.message)return e.native_result.message;let C=e?.command_record,H=C?.result;return C?.status==="terminal"?`${H?.message||"Recorded Save command completed."}${H?.commit?` Commit ${H.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewSave(){if(this.fileChoiceBlocked()||this.dirty)return;let e=this.displayEpoch,C=this.result;this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1,this.scopeAck=!1;try{let H=await this.runCommand("native_review_save",{selected:[...this.selectedFiles],subject:this.saveSubject,...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});e===this.displayEpoch&&C===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=H?.native_result?.review_id?H.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(H){this.error=H.message}finally{this.pending=!1}}async confirmSave(){if(this.blocked||this.pending||!this.saveReview)return;let e=this.saveReview;if(e.parent_required&&!this.parentsAck||e.scope_changed&&!this.scopeAck)return;let C={review_id:e.review_id,parents_ack:this.parentsAck,scope_ack:this.scopeAck};this.pending=!0,this.invalidateResult(),this.error="";try{let H=await this.runCommand("native_save",C);this.saveMessage=this.nativeSaveMessage(H)}catch(H){this.error=H.message}finally{this.pending=!1}}async inspectSave(){let e=this.config?.save_operation;if(!(this.pending||!e||!e.inspect_available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let C=await this.runCommand("native_inspect_save",{operation_id:e.operation_id});this.saveMessage=this.nativeSaveMessage(C)}catch(C){this.error=C.message}finally{this.pending=!1}}}async loadHistory(e=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let C=this.history;this.invalidateResult();let H=this.displayEpoch;this.pending=!0,this.error="";try{let V=await this.runCommand("native_history",e?{offset:e,source:C?.source,scope:C?.scope}:{});H===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=V?.native_result||null)}catch(V){this.error=V.message}finally{this.pending=!1}}async chooseHistory(e){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(H=>H.commit===e))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let C=++this.displayEpoch;this.pending=!0,this.error="";try{let H=await this.runCommand("native_history_diff",{commit:e});C===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=H?.native_result||null)}catch(H){this.error=H.message}finally{this.pending=!1}}toggleHistory(e,C,H){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(e)){H&&(H.checked=this.historySelected.has(e));return}let V=new Set(this.historySelected);C?V.add(e):V.delete(e),this.historySelected=V,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let e=this.displayEpoch,C=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let H=await this.runCommand("native_review_restore",{commit:C.commit,selected:[...this.historySelected]});e===this.displayEpoch&&C===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=H?.native_result?.review_id?H.native_result:null)}catch(H){this.error=H.message}finally{this.pending=!1}}historyTemplate(e){return n`<vaadin-button data-testid="native-history" ?disabled=${e||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?n`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(C=>n`<p><vaadin-button ?disabled=${e} @click=${()=>this.chooseHistory(C.commit)}>${C.subject} — ${C.date}</vaadin-button> <code>${C.commit}</code></p>`)}
        ${this.history.next_offset!==null?n`<vaadin-button ?disabled=${e} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:n`<p>End of reachable history.</p>`}`:l}
      ${this.historyDiff?n`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(C=>n`<p><vaadin-checkbox .label=${`Restore file: ${C}`} .checked=${this.historySelected.has(C)} ?disabled=${e} @change=${H=>this.toggleHistory(C,H.target.checked,H.target)}></vaadin-checkbox></p>`)}
        <vaadin-button data-testid="native-review-restore" ?disabled=${e||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:l}`}applyAttributesText(e){let C=H=>typeof H=="number"?H.toString(8).padStart(4,"0"):H;return JSON.stringify((e||[]).map(H=>({...H,current:H.current?{...H.current,mode:C(H.current.mode)}:null,changes:Object.fromEntries(Object.entries(H.changes||{}).map(([V,r])=>[V,V==="mode"?{before:C(r.before),after:C(r.after)}:r]))})),null,2)}setApplyAcknowledgement(e,C,H){if(["applyAck","applyParentsAck","applyBackupAck"].includes(e)){if(this.blocked||this.pending||!this.applyReview||!["connected","http"].includes(this.connection)||e==="applyBackupAck"&&!this.applyReview.backup_warning){H&&(H.checked=this[e]);return}this[e]=!!C,H&&(H.checked=this[e])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let e=this.displayEpoch,C=this.result;this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let H=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles],...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});e===this.displayEpoch&&C===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=H?.native_result?.review_id?H.native_result:null)}catch(H){this.error=H.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let e={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let C=await this.runCommand("native_apply",e);this.applyMessage=C?.native_result?.message||C?.message||"Apply command recorded; inspect recovery."}catch(C){this.error=C.message}finally{this.pending=!1}}recoveryActionCurrent(e){let C=this.config?.apply_operation?.operation_id||this.config?.apply_status?.command_id;return this.recoveryAction===e&&this.isConnected!==!1&&(!C||C===e.ownerId)}rollbackUnconfirmed(e){return!!(this.rollbackReceipt&&this.rollbackReceipt.ownerId===e?.operation_id&&!this.rollbackReceipt.settled)}showRollbackReceipt(){let e=this.rollbackReceipt,C=this.recoveryAction;!e||this.config?.apply_operation?.operation_id&&this.config.apply_operation.operation_id!==e.ownerId||e.settled&&C?.command==="native_rollback_apply"&&C.ownerId===e.ownerId&&(this.pending=!1,this.recoveryError?.action===C&&this.error===this.recoveryError.message&&(this.error="",this.recoveryError=null))}async resolveApply(e,C=!1){let H=this.config?.apply_operation;if(this.pending||!H?.available||!["connected","http"].includes(this.connection)||H.storage&&["native_leave_apply","native_verify_apply","native_reboot_host"].includes(e)||e==="native_reboot_host"&&(this.rebootAttempted===H.operation_id||!C||!H.recovery_status?.reboot_available||this.recoveryRemaining(H)>0)||e==="native_verify_apply"&&(!C||!H.recovery_status?.verify_available)||e==="native_rollback_apply"&&(H.recovery_status?.rollback_blocked||this.rollbackUnconfirmed(H)))return;e==="native_reboot_host"&&(this.rebootAttempted=H.operation_id);let V={command:e,ownerId:H.operation_id};this.recoveryAction=V,e==="native_rollback_apply"&&(this.applyMessage=""),this.recoveryConfirm=null,this.pending=!0,this.invalidateResult(),this.error="";try{let r=await this.runCommand(e,{operation_id:H.operation_id,...e==="native_reboot_host"?{confirmed:!0}:{}});if(!this.recoveryActionCurrent(V)||r?.observerDetached)return;e!=="native_rollback_apply"&&(this.applyMessage=[r?.native_result?.message||r?.message||"Recovery command recorded",r?.native_result?.reason].filter(Boolean).join(" ")),this.showRollbackReceipt()}catch(r){if(!this.recoveryActionCurrent(V))return;e==="native_rollback_apply"&&this.rollbackReceipt?.settled&&this.rollbackReceipt.ownerId===V.ownerId||(this.error=r.message,this.recoveryError={action:V,message:r.message})}finally{this.recoveryActionCurrent(V)&&(this.pending=!1)}}applyTemplate(e,C=!0){let H=this.applyReview,V=C?this.config?.apply_operation:null,r=H?.write_policy==="restore";return n`${C&&this.rollbackReceipt?n`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>`:l}${this.result&&this.result.intent!=="save"?n`<vaadin-button data-testid="native-review-apply" ?disabled=${e||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Review Apply</vaadin-button>`:l}
      ${H?n`<h3>${r?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${r?n`<p>Historical target <code>${H.target_commit}</code></p>`:l}<p>${H.message}</p>${H.service_policy?n`<p data-testid="native-apply-lifecycle">${H.storage?"Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness":"After validation: "+(H.service_policy.restart?"restart Core once and verify readiness":"use the reviewed reload policy")}. Recovery remains available if the outcome is uncertain.</p>`:l}<p>Source <code>${H.source}</code></p><pre>${H.patch||"Metadata only"}</pre>
        <pre>${this.applyAttributesText(H.attributes)}</pre><h4>Separate parent attribute group</h4><pre>${this.applyAttributesText(H.parent_changes)}</pre>
        <vaadin-checkbox label="Approve displayed parent attribute deltas and required new parent attributes" .checked=${this.applyParentsAck} ?disabled=${e} @change=${L=>this.setApplyAcknowledgement("applyParentsAck",L.target.checked,L.target)}></vaadin-checkbox>
        <vaadin-checkbox .label=${r?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${e} @change=${L=>this.setApplyAcknowledgement("applyAck",L.target.checked,L.target)}></vaadin-checkbox>
        <p>Backup admission: ${H.backup_status}</p>
        ${H.backup_warning?n`<vaadin-checkbox .label=${r?"Continue without a fresh backup for this exact Restore":"Continue without a fresh backup for this reviewed Apply"} .checked=${this.applyBackupAck} ?disabled=${e} @change=${L=>this.setApplyAcknowledgement("applyBackupAck",L.target.checked,L.target)}></vaadin-checkbox>`:l}
        <vaadin-button data-testid="native-confirm-apply" ?disabled=${e||H.file_metadata_required&&!this.applyAck||H.parent_required&&!this.applyParentsAck||H.backup_unavailable||H.backup_warning&&!this.applyBackupAck} @click=${()=>{!e&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${r?"Confirm exact Restore":"Confirm Apply"}</vaadin-button>
        <vaadin-confirm-dialog .opened=${this.applyConfirmOpen} .header=${r?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${r?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,r&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${r?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} ${H.storage?"Core is stopped before the recovery point is captured. Any selected change while stopping requires a new Review.":"A recovery point is captured first."} ${!H.storage&&H.service_policy?.restart?"Successful validation is followed by one Core restart; this replaces YAML and theme reloads.":""}</p></vaadin-confirm-dialog>`:l}
      ${V?n`<p>Native ${V.write_policy==="restore"?"exact Restore":"Apply"} ${V.phase}. Recovery is explicit; nothing repeats on reload.</p>
        ${V.storage?n`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped checkpoint, including credentials and integration settings. Core remains stopped. Private copies can enter whole-config backups. Stop/Start never repeat. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${V.storage_lifecycle?.stop?.outcome||"no recorded request"}. Start: ${V.storage_lifecycle?.start?.outcome||"no recorded request"}. ${V.recovery_status?.reason||""}</p>`:l}
        <vaadin-button data-testid="native-inspect-apply" ?disabled=${this.pending||!V.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${V.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button data-testid="native-rollback-apply" ?disabled=${this.pending||this.rollbackUnconfirmed(V)||!V.available||V.recovery_status?.rollback_blocked||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_rollback_apply")}>Roll Back</vaadin-button>
        ${!V.storage&&V.lifecycle&&!["returned_success","returned_error","never_sent"].includes(V.lifecycle.outcome)?n`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${V.recovery_status?.core||"unknown"}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(V))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(V)}. No restart or reboot repeats automatically.</p><p>Restart response: ${V.lifecycle.outcome}. The original request is never repeated. ${V.recovery_status?.rollback_blocked?"Roll Back is blocked until a verified new host boot because the old restart could still execute.":""}</p>
          ${V.recovery_status?.reboot?n`<p>Host reboot attempt: ${V.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!V.recovery_status.new_boot&&!["returned_error","never_sent"].includes(V.recovery_status.reboot.outcome)?"Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.":""}</p>`:l}
          <vaadin-button data-testid="native-verify-apply" ?disabled=${this.pending||!V.available||!V.recovery_status?.verify_available||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&V.available&&V.recovery_status?.verify_available&&(this.recoveryConfirm="native_verify_apply")}}>Verify Apply</vaadin-button>
          <vaadin-button data-testid="native-reboot-host" ?disabled=${this.pending||this.rebootAttempted===V.operation_id||!V.available||!V.recovery_status?.reboot_available||this.recoveryRemaining(V)>0||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&V.available&&V.recovery_status?.reboot_available&&!this.recoveryRemaining(V)&&(this.recoveryConfirm="native_reboot_host")}}>${this.recoveryRemaining(V)>0?`Reboot HA (${this.recoveryRemaining(V)})`:"Reboot HA"}</vaadin-button>
          <vaadin-confirm-dialog .opened=${!!this.recoveryConfirm} .header=${this.recoveryConfirm==="native_reboot_host"?"Reboot Home Assistant host?":"Verify current Apply configuration?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,!0)}><p>${this.recoveryConfirm==="native_reboot_host"?"Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.":"Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out."}</p></vaadin-confirm-dialog>`:l}
        ${!V.storage&&!V.app_service&&(!V.lifecycle||["returned_success","returned_error","never_sent"].includes(V.lifecycle.outcome))?n`<vaadin-button data-testid="native-leave-apply" ?disabled=${this.pending||!V.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:l}`:l}
      ${this.applyMessage&&this.applyMessage!==this.rollbackReceipt?.message?n`<p role="status">${this.applyMessage}</p>`:l}`}saveTemplate(e){let C=this.saveReview;return n`${this.config?.save_operation?n`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:l}
      ${this.saveMessage?n`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:l}
      ${this.result&&this.result.intent!=="apply"?n`<vaadin-text-field label="Commit subject" .value=${this.saveSubject} ?disabled=${e} @value-changed=${H=>{this.saveSubject!==H.detail.value&&(this.saveSubject=H.detail.value,this.saveReview=null)}}></vaadin-text-field>
        <vaadin-button data-testid="native-review-save" ?disabled=${e||this.dirty} @click=${()=>this.reviewSave()}>Review Save</vaadin-button>`:l}
      ${C?n`<section data-testid="native-save-review"><h3>Review Save to Git</h3><p>Source <code>${C.source}</code>, branch <code>${C.branch}</code></p><p>Commit subject: ${C.subject}</p>
        <p>Only these selected files and the exact reviewed controls enter Git. Save never writes live Home Assistant files.</p>
        ${C.files.map(H=>n`<vaadin-details opened><vaadin-details-summary slot="summary">${H.path}</vaadin-details-summary><p>${this.metadataText(H.metadata)}</p><pre>${H.patch||"No content patch; file attributes are reviewed above."}</pre></vaadin-details>`)}
        <h4>Shared parent metadata changes</h4><p>These directory attributes are shared history observations, separate from file choices.</p>
        ${C.parent_changes.map(H=>n`<p><code>${H.path}</code>: ${this.metadataText(H)}</p>`)}
        ${C.parent_changes.length||C.parent_required?n`<vaadin-checkbox label="Include these shared parent attributes" .checked=${this.parentsAck} ?disabled=${e} @change=${H=>this.setSaveAcknowledgement("parents",H.target.checked,H.target)}></vaadin-checkbox><p>${C.parent_required?"Required: selected files need new parent records.":"Optional: leaving unchecked preserves historical parent attributes."}</p>`:n`<p>No parent attribute changes.</p>`}
        ${C.scope_changed?n`<h4>Atomic folder configuration and index-only exclusions</h4><p>These removals leave live files untouched.</p>${C.exclusions.map(H=>n`<p>Remove from Git index: <code>${H}</code></p>`)}
          <vaadin-checkbox label="Approve this complete folder/control and exclusion group" .checked=${this.scopeAck} ?disabled=${e} @change=${H=>this.setSaveAcknowledgement("scope",H.target.checked,H.target)}></vaadin-checkbox>
          <vaadin-details><vaadin-details-summary slot="summary">Exact folder control before / after</vaadin-details-summary><pre>${C.previous_scope_document||"No previous control document."}</pre><pre>${C.scope_document}</pre></vaadin-details>`:l}
        ${C.ambiguous_preserved.length?n`<p>Unproven old ownership: these repository entries are preserved.</p>${C.ambiguous_preserved.map(H=>n`<p><code>${H}</code></p>`)}`:l}
        <vaadin-details><vaadin-details-summary slot="summary">Exact permissions control before / after</vaadin-details-summary><pre>${C.previous_permissions||"No historical numeric metadata."}</pre><pre>${this.parentsAck?C.permissions_with_parents:C.permissions_preserved||"Parent acknowledgement required before this manifest can be saved."}</pre></vaadin-details>
        <vaadin-button data-testid="native-confirm-save" ?disabled=${e||C.parent_required&&!this.parentsAck||C.scope_changed&&!this.scopeAck} @click=${()=>{this.saveConfirmOpen=!0}}>Confirm Save to Git</vaadin-button>
      </section>`:l}
      <vaadin-confirm-dialog .opened=${this.saveConfirmOpen&&!e} header="Publish reviewed Save?" confirm-text="Save to Git" cancel-button-visible @confirm=${()=>this.confirmSave()} @cancel=${()=>{this.saveConfirmOpen=!1}}><p>Publish only the selected files and exact reviewed control groups to ${C?.branch||""}?</p><p>${C?.subject||""}</p><p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}treeName=(e,C,H)=>{let V=e.firstElementChild;V||(V=document.createElement("vaadin-grid-tree-toggle"),V.addEventListener("expanded-changed",M=>{let s=M.detail.value;if(s===V.renderedExpanded||V.leaf)return;let d=this.renderRoot.querySelector("vaadin-grid");s?d.expandItem(V.treeItem):d.collapseItem(V.treeItem)}),V.append(document.createElement("span"),document.createTextNode("")),e.append(V,document.createElement("span")));let{item:r,expanded:L,level:i,hasChildren:o}=H;V.treeItem=r,V.renderedExpanded=L,V.dataset.treePath=r.path,V.level=i,V.leaf=!o,V.expanded=L,h1(this.treeIcon(r),V.firstElementChild),V.lastChild.textContent!==r.name&&(V.lastChild.textContent=r.name);let a=this.treeErrors.get(r.path);h1(a?n`<p role="alert" class="error">${a}</p><vaadin-button theme="small" @click=${()=>this.refreshTree()}>Retry loading ${r.name}</vaadin-button>`:l,e.lastElementChild)};treeIcon(e){let C=e.kind==="directory";return n`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${C?"Folder":"File"} data-tree-icon=${C?"mdi:folder":"mdi:file-outline"}>
      <path d=${C?a0:o0}></path></svg>`}treeCheckbox(e,C){if(e.kind!=="directory")return l;let H=this.folderState(e.path);return n`<vaadin-checkbox aria-label=${`Track folder ${e.name}`} data-track-path=${e.path}
      .checked=${C2(H.checked)} .indeterminate=${C2(H.indeterminate)} ?disabled=${C||!e.selectable}
      @change=${V=>{this.blocked||this.pending||!e.selectable||this.toggleFolder(e.path,this.folderState(e.path).indeterminate||V.target.checked)}}></vaadin-checkbox>`}structureTemplate(e){let C=this.treeErrors.get("");return n`<h2>Tracked Structure</h2>
      <div class="actions">
        <vaadin-button data-testid="native-prepare" ?disabled=${e} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button>
        <vaadin-button data-testid="native-refresh-tree" ?disabled=${e} @click=${()=>this.refreshTree()}>Refresh Tree</vaadin-button>
      </div>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      ${C?n`<p role="alert" class="error">${C}</p>`:l}
      <vaadin-grid id="native-folders" data-testid="native-folders" aria-label="Tracked folder structure"
        item-id-path="path" item-has-children-path="hasChildren" .dataProvider=${this.provideTree}>
        <vaadin-grid-column header="Name" flex-grow="1" width="160px"
          .renderer=${this.treeName}></vaadin-grid-column>
        <vaadin-grid-column header="Reason" flex-grow="1" width="140px"
          ${P5(H=>H.reason?n`<span class="muted tree-reason" data-reason-path=${H.path}>${H.reason}</span>`:l,[])}></vaadin-grid-column>
        <vaadin-grid-column header="Track" flex-grow="0" width="75px"
          ${P5(H=>this.treeCheckbox(H,e),[e,this.draft])}></vaadin-grid-column>
      </vaadin-grid>
      <p>Include: <code>${this.draft.include.join(", ")||"(none)"}</code><br>Exclude: <code>${this.draft.exclude.join(", ")||"(none)"}</code></p>
      <div class="actions"><vaadin-button data-testid="native-confirm" ?disabled=${e||!this.dirty&&this.config?.confirmed}
        @click=${()=>{this.confirmOpen=!0}}>Confirm Selection</vaadin-button></div>
      <p role="status">${this.pending?"Working\u2026":this.dirty?"Confirm the updated selection.":this.config?.confirmed?"Folder configuration confirmed.":"Select and confirm the folders to track."}</p>
      ${this.error||this.config?.error?n`<p role="alert" class="error">${this.error||this.config.error}</p>`:l}
      <vaadin-confirm-dialog .opened=${this.confirmOpen&&!e} header="Confirm folder configuration" confirm-text="Confirm Selection" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}><p>Include recursively: ${this.draft.include.join(", ")||"(none)"}</p><p>Exclude recursively: ${this.draft.exclude.join(", ")||"(none)"}</p><p>This stores folder configuration only.</p></vaadin-confirm-dialog>`}render(){let e=this.blocked||this.pending||this.scopeDirty;if(this.mode==="structure")return this.structureTemplate(e);if(this.mode==="history")return n`<h2>Git History</h2>${this.historyTemplate(e)}${this.applyTemplate(e,!1)}
      ${this.error?n`<p role="alert" class="error">${this.error}</p>`:l}`;let C=this.result?.patches||[],H=C.length>0&&C.every(V=>this.unwrappedFiles.has(V.path));return n`<h2>Change List</h2>
      ${this.pending&&!this.result?n`<p role="status">Working…</p>`:l}
      ${this.error?n`<p role="alert" class="error">${this.error}</p>`:l}
      ${this.result?n`<section data-testid="native-result">
        <div class="actions">
          <vaadin-button theme="secondary" ?disabled=${!C.length} @click=${()=>{this.unwrappedFiles=new Set(H?[]:C.map(V=>V.path))}}>${H?"Wrap All Lines":"Unwrap All Lines"}</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${e||!C.length} @click=${()=>this.selectAllFiles(!0)}>Select All</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${e||!C.length} @click=${()=>this.selectAllFiles(!1)}>Select None</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${!C.length} @click=${()=>this.expandAllFiles(!0)}>Expand All</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${!C.length} @click=${()=>this.expandAllFiles(!1)}>Collapse All</vaadin-button>
        </div>
        <h3>${this.result.intent==="apply"?"Git to HA":"HA to Git"}</h3>
        <p role="status" data-testid="native-selected-count">Selected files: ${this.selectedFiles.size} / ${C.length}</p>
        ${C.length?this.fileRows():n`<p>No file changes found.</p>`}
        <vaadin-details><vaadin-details-summary slot="summary">Preview source and diagnostics</vaadin-details-summary>
          <p>Source: <code>${this.result.source}</code></p><p>${this.result.normalization}</p>
          ${this.result.policies.map(V=>n`<p><code>${V.path}</code>: ${V.status} (${V.source})</p>`)}
          ${[...this.result.blocked,...this.result.issues].map(V=>n`<p><code>${V.path}</code>: ${V.reason}${V.policy?` (${V.policy}:${V.line} ${V.pattern})`:""}</p>`)}
        </vaadin-details>
      </section>`:l}
      ${this.saveTemplate(e)}${this.applyTemplate(e)}`}};customElements.define("ha-ops-native-preview",z3);var W3=class extends c{static properties={connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},rollbackReceipt:{attribute:!1},scopeDirty:{state:!0}};static styles=p`
    :host { display: contents; }
    vaadin-confirm-dialog.version-mismatch {
      --vaadin-confirm-dialog-width: min(420px, calc(100vw - 32px));
      --vaadin-confirm-dialog-max-width: calc(100vw - 32px);
    }
    vaadin-confirm-dialog.version-mismatch::part(backdrop) {
      background: rgba(0, 0, 0, 0.33);
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack {
      --vaadin-button-background: #f6f8fa;
      --vaadin-button-border-color: #8c959f;
      --vaadin-button-border-radius: 6px;
      --vaadin-button-border-width: 1px;
      --vaadin-button-text-color: #24292f;
      font-weight: 700;
      margin-inline-end: 8px;
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack:hover {
      --vaadin-button-background: #eaeef2;
      --vaadin-button-border-color: #6e7781;
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack:focus-visible {
      outline: 2px solid #0969da;
      outline-offset: 2px;
    }
    .deleted-device-summary-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      min-width: 0;
      width: 100%;
    }
    vaadin-details-summary::part(content) {
      width: 100%;
      min-width: 0;
    }
    .deleted-device-summary-left {
      min-width: 0;
      flex: 1 1 auto;
    }
    .deleted-device-summary-main {
      display: block;
      font-size: 1rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
    .deleted-device-summary-meta {
      display: block;
      color: var(--ha-ops-muted-text, #57606a);
      font-size: .9rem;
      font-weight: 400;
      margin-top: 2px;
      overflow-wrap: anywhere;
    }
    .deleted-device-summary-identifier {
      flex: 0 1 auto;
      max-width: 48%;
      color: var(--ha-ops-muted-text, #57606a);
      font-size: .85rem;
      font-weight: 400;
      overflow-wrap: anywhere;
      text-align: right;
      white-space: normal;
    }
    .deleted-device-group li {
      min-width: 0;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    @media (max-width: 640px) {
      .deleted-device-summary-row {
        flex-wrap: wrap;
      }
      .deleted-device-summary-identifier {
        flex-basis: 100%;
        max-width: 100%;
        text-align: left;
      }
    }
  `;constructor(){super(),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=A1(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.rollbackRequest=null,this.rollbackReceipt=null,this.clientError=""}connectedCallback(){super.connectedCallback(),this.directMode=window.haOpsDirect===!0,this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.shouldReconnect=!1,this.httpReadEpoch=(this.httpReadEpoch||0)+1,this.httpReadController?.abort(),this.rollbackRequest?.resolveJournal?.({observerDetached:!0}),this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.resizeObserver||this.observeLayout()}actionButton(e,C,{disabled:H=!1,confirm:V="",payload:r={},theme:L="secondary"}={}){return n`<vaadin-button theme=${L} ?disabled=${H||!!(this.directMode&&!p4.has(e))}
      @click=${()=>this.issue(e,r,V)}>${C}</vaadin-button>`}issue(e,C={},H=""){if(H){this.confirmCommand={command:e,payload:C},this.confirmMessage=H,this.confirmOpen=!0;return}let V=new URL(e.replaceAll("_","-"),Y()).href;this.dispatchCommand(e,V,C).catch(r=>this.handleCommandError(r))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.directMode||this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||this.versionMismatchOpen}renderGitAccess(){let e=this.view.git_access||{},C=e.mode||"none",H=C==="manual"?"notice.git_auth_manual":C==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",V=e.uses_ssh?C==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return n`<section class="card wide" data-testid="git-access-section">
      <h2>${Z("heading.git_access")}</h2>
      <p>${Z(H)}</p>
      ${V?n`<p>${Z(V)}</p>`:l}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",Z(C==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${C==="generated"?n`<p>${Z("notice.git_auth_generated_hint")}</p>
        <pre>${e.public_key||""}</pre>`:l}
    </section>`}runNative=async(e,C,H)=>{if(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_review_apply","native_history","native_history_diff","native_review_restore"].includes(e))for(let L of this.querySelectorAll("ha-ops-native-preview"))L.mode!==H&&L.invalidateReview();let r=await this.dispatchCommand(e,new URL(e.replaceAll("_","-"),Y()).href,C);return r?.view&&this.applyBaseline(r),r};startDirectionalPreview(e){let C=this.view.native;this.scopeDirty||!C?.prepared||!C?.confirmed||this.directMode||this.state.deleted_devices_pending_confirmation||this.mutationBlocked()||this.querySelector('[data-testid="change-list"]')?.act("native_preview",{direction:e})}render(){if(!Object.keys(this.view||{}).length)return n`<main><section class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError||"Loading\u2026"}</p></section></main>`;let e=this.mutationBlocked(),C=!!this.state.deleted_devices_pending_confirmation,H=e||C||this.directMode,V=C?"pending decision":this.state.last_status||"idle",r=this.connection==="unknown"?"unknown":V==="success"?A.statusDone||"done":V,L=this.view.native,i=[L?.prepared?"":"Refresh Git Source.",!L?.confirmed||this.scopeDirty?"Confirm Selection in Tracked Structure.":""].filter(Boolean).join(" "),o=H||!!i;return n`
      <main>
        <div class="top-grid">
          <section class="card control-card">
            <div class="title-row"><h1>${Z("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${V} .label=${r} data-status-code=${V} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion||""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>Review and publish selected changes with the native Git workflow.</p>
            <dl>
              <dt>${Z("field.branch")}</dt><dd><code>${this.view.branch||""}</code></dd>
              <dt>${Z("field.auth_mode")}</dt><dd>${this.view.auth_mode||""}</dd>
              <dt>${Z("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at||this.state.last_run_at||""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            <div class="actions">
              <section class="action-section"><h2>HA to Git</h2><div class="action-row">
                <vaadin-button data-testid="native-preview-save" ?disabled=${o}
                  aria-describedby=${i?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("save")}>Preview HA to Git</vaadin-button>
              </div></section>
              <section class="action-section"><h2>Git to HA</h2><div class="action-row">
                <vaadin-button data-testid="native-preview-apply" ?disabled=${o}
                  aria-describedby=${i?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("apply")}>Preview Git to HA</vaadin-button>
              </div></section>
              ${i?n`<p id="native-preview-warning" data-testid="native-preview-warning" role="status">
                <ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${i}
              </p>`:l}
              <section class="action-section"><h2>${Z("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",Z("action.check_disk_usage"),{disabled:H})}
                ${this.actionButton("docker_build_cache_prune",Z("action.clear_docker_build_cache"),{disabled:H||!this.view.docker_build_cache?.available,confirm:Z("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?this.state.docker_build_cache_prune_fence?n`<p class="muted" role="status">${Z("docker_prune.disabled.fence")}</p>`:l:n`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section class="action-section"><h2>${Z("heading.deleted_devices")}</h2><div class="action-row">
                ${this.actionButton("deleted_devices_preview",Z("action.check_deleted_devices"),{disabled:H})}
              </div></section>
              <section class="action-section"><h2>${Z("heading.retained_devices")}</h2><div class="action-row">
                ${this.actionButton("retained_devices_preview",Z("action.check_retained_devices"),{disabled:H})}
              </div></section>
            </div>
          </section>
          <section class="card details-card"><div class="details-header"><h2>${Z("heading.log")}</h2></div>
            <ha-ops-log .writeWarnings=${this.view.native_live_write_warnings||[]} .journal=${L?.apply_operation?.journal||L?.apply_status?.journal||[]}
              .operation=${L?.apply_operation} .applyOutcome=${L?.apply_status} .connection=${this.connection} .csrf=${this.directCsrf}
              .lineContext=${JSON.stringify([this.state.last_action,this.state.last_run_at])} .lines=${[...this.state.last_details||[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        <ha-ops-native-preview mode="changes" data-testid="change-list" .refreshState=${()=>this.loadHttpBaseline()}
          .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${L}
          .scopeDirty=${this.scopeDirty} .blocked=${H} .connection=${this.connection} .runCommand=${(a,M)=>this.runNative(a,M,"changes")}></ha-ops-native-preview>
        ${this.state.active_operation?.phase==="recovery_required"?n`
          <section class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${Z("heading.manual_recovery")}</h2>
            <p>${Z("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||Z("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?n`<p>${Z("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:l}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?n`
              <p>${Z("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:l}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?n`
              <p>${Z("recovery.pre_refs_match",{value:Z(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?n`
              <p>${Z("recovery.snapshot_available",{value:Z(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.affected_targets?.length?n`
              <p>${Z("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:l}
          </section>`:l}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?n`
          <section class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${Z("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?Z("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?Z("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?Z("message.docker_prune_phase_dispatching"):Z("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",Z("action.acknowledge_docker_prune"),{disabled:this.directMode||!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):l}
          </section>`:l}
        <div id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode?n`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>`:n`<p>${this.view.direct_access?.message||"Previously authorized browsers can use configured HTTPS recovery while Core is unavailable."}</p><vaadin-button data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available||this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
        ${this.directMode?l:n`<ha-ops-native-preview mode="structure" data-testid="tracked-structure"
          .backendVersion=${this.backendVersion} .config=${L} .blocked=${H}
          .draftChanged=${a=>{this.scopeDirty=a}}
          .connection=${this.connection} .runCommand=${(a,M)=>this.runNative(a,M,"structure")}></ha-ops-native-preview>
        <ha-ops-native-preview mode="history" data-testid="git-history" .backendVersion=${this.backendVersion} .config=${L}
          .scopeDirty=${this.scopeDirty} .blocked=${H} .connection=${this.connection} .runCommand=${(a,M)=>this.runNative(a,M,"history")}></ha-ops-native-preview>`}
      </main>
      <vaadin-confirm-dialog
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${A.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${A.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${A.reloadHaOps||"Reload HA Ops"}
        reject-button-visible
        @confirm=${this.reloadHaOps}
        @cancel=${this.acknowledgeVersionMismatch}
      >
        <vaadin-button
          slot="reject-button"
          class="version-mismatch-ack"
          theme="secondary"
          @click=${this.acknowledgeVersionMismatch}
        >
          ${A.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let e=this.querySelector(".control-card"),C=this.querySelector(".details-card");if(!e||!C)return;let H=()=>{Math.abs(e.getBoundingClientRect().top-C.getBoundingClientRect().top)<2?C.style.setProperty("--details-card-height",`${e.getBoundingClientRect().height}px`):C.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(H),this.resizeObserver.observe(e),window.addEventListener("resize",H),H()}confirmMutation=()=>{let e=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,e&&this.issue(e.command,e.payload)};async allowDirectBrowser(){this.directBusy=!0,this.requestUpdate();let e;try{if(e=window.open("about:blank","_blank"),!e)throw Error("Popup blocked");e.opener=null;let C=e.document.createElement("meta");C.name="referrer",C.content="no-referrer",e.document.head.append(C)}catch{e&&!e.closed&&e.close(),this.clientError="Allow popups, then explicitly allow this browser again.",this.directBusy=!1,this.requestUpdate();return}try{let C=await fetch(new URL("api/direct-access/setup",Y()),{cache:"no-store"}),H=await C.json();if(!C.ok||!H.ok)throw Error(H.message||"HTTPS recovery unavailable.");let V=await fetch(new URL("api/direct-access/allow",Y()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nonce:H.nonce,address:H.origin})}),r=await V.json();if(!V.ok||!r.ok)throw Error(r.message||"Browser authorization refused.");if(e.closed)throw Error("The recovery window was closed; explicitly allow this browser again.");e.location.replace(r.url)}catch(C){e.close(),this.clientError=C.message}finally{this.directBusy=!1,this.requestUpdate()}}async dispatchCommand(e,C,H={}){if(this.directMode&&!p4.has(e))throw new Error("Direct HTTPS permits existing recovery only.");if(this.commandIntent||e==="generate_key"&&this.gitAccessBlocked())return;let V={command_id:i6(),command:e,generation:Number(this.state.operation_generation||0),payload:structuredClone(H)},r={id:V.command_id,generation:V.generation,command:e,sent:!1,recordSeen:!1};e==="native_rollback_apply"&&(r.ownerId=H.operation_id,r.journalPromise=new Promise(i=>{r.resolveJournal=i}),this.rollbackRequest=r,this.updateRollbackReceipt()),this.commandIntent=r,this.requestUpdate();let L=!1;try{let i=this.socket,o=e==="native_preview"||e==="native_review_apply";if(!o&&m4.has(e)&&i&&i.readyState===window.WebSocket.OPEN&&!this.replayPending){let d=String(this.nextRequestId++),u=new Promise((Q,N)=>this.pending.set(d,{resolve:Q,reject:N,sent:!1,commandId:V.command_id})),b=this.pending.get(d);i.send(JSON.stringify({id:d,...V})),r.sent=!0,b.sent=!0;let v=await this.waitForRollbackJournal(r,u);if(v.observerDetached)return v;if(this.provenRollbackRefusal(r,v,v.status)&&(r.definitiveRefusal=v.message),!v.ok)throw L=!0,new Error(v.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=V.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),J9.has(e)&&await this.pollCommandState(V.command_id),v}if(!o&&m4.has(e)&&i&&i.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");r.sent=!0;let a,M=fetch(C,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch",...this.directMode?{"X-CSRF-Token":this.directCsrf||""}:{}},body:JSON.stringify(V)}).then(async d=>{a=d.status;let u=await d.json();return d.ok?u:{...u,ok:!1}}),s=await this.waitForRollbackJournal(r,M);if(s.observerDetached)return s;if(this.provenRollbackRefusal(r,s,a)&&(r.definitiveRefusal=s.message),!s.ok)throw L=!0,new Error(s.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=V.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),e!=="native_rollback_apply"&&!s.journal_receipt&&await this.pollHttpCommand(V.command_id),s}catch(i){let o=this.commandIntent===r;if(e==="native_rollback_apply"&&r.sent){let a=c4(this.state,this.view.native,r);if(a?.settled)return this.rollbackJournalResult(a);if(r.transportError=i.message,r.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},r.id)){let M=this.updateRollbackReceipt();if(M?.settled)return this.rollbackJournalResult(M)}throw this.rollbackRequest===r&&(this.uncertainCommandId=r.id,this.scheduleHttpPoll(0)),i}throw!r.sent||L?(!r.sent&&this.rollbackRequest===r&&(this.rollbackRequest=null,this.updateRollbackReceipt()),o&&(this.commandIntent=null),this.acceptedCommandId===r.id&&(this.acceptedCommandId=null),this.uncertainCommandId===r.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):o&&(this.uncertainCommandId=r.id,this.reconcileAcceptedCommand(),this.requestUpdate()),i}}provenRollbackRefusal(e,C,H){if(e.command!=="native_rollback_apply"||H!==409||C?.status!==409||C?.ok!==!1||C.schema_version!==1||typeof C.message!="string"||!C.message.trim())return!1;let V=C.unclaimed_rollback,r=C.state;return!!(V&&Object.keys(V).sort().join(",")==="command,command_id,generation,operation_id,state_revision"&&Number.isSafeInteger(V.generation)&&V.generation>=0&&V.command==="native_rollback_apply"&&V.command_id===e.id&&V.operation_id===e.ownerId&&V.generation===e.generation&&Number.isSafeInteger(V.state_revision)&&V.state_revision>=0&&V.state_revision===r?.state_revision&&r?.command_records&&typeof r.command_records=="object"&&!Array.isArray(r.command_records)&&!Object.hasOwn(r.command_records,e.id)&&!Object.hasOwn(this.state.command_records||{},e.id))}rollbackJournalResult(e){return{ok:e.kind==="completed",message:e.message,native_result:{message:e.message},journal_receipt:e}}updateRollbackReceipt(){let e=this.rollbackRequest;this.rollbackReceipt=c4(this.state,this.view.native,e),e?.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},e.id)&&this.rollbackReceipt?.kind==="unknown"&&(this.rollbackReceipt={commandId:e.id,ownerId:e.ownerId,kind:"failed",message:e.definitiveRefusal,settled:!0});let C=(this.state.active_operation?.command==="native_apply"?this.state.active_operation.command_id:this.view.native?.apply_operation?.operation_id)||this.view.native?.apply_status?.command_id;e&&C&&C!==e.ownerId&&(e.superseded=!0);let H=this.rollbackReceipt;return e&&H&&!H.settled&&Object.hasOwn(this.state.command_records||{},e.id)&&(e.definitiveRefusal=null,e.observationSettled=!1,e.sent&&!e.superseded&&(this.acceptedCommandId=e.id)),e&&H?.settled&&H.commandId===e.id&&H.ownerId===e.ownerId&&(e.observationSettled=!0,this.commandIntent===e&&(this.commandIntent=null),this.acceptedCommandId===e.id&&(this.acceptedCommandId=null),this.uncertainCommandId===e.id&&(this.uncertainCommandId=null),!this.httpAuthorizationFailed&&(this.clientError===e.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),e.resolveJournal?.(this.rollbackJournalResult(H))),H}waitForRollbackJournal(e,C){return e.command!=="native_rollback_apply"?C:(this.scheduleHttpPoll(0),Promise.race([C,e.journalPromise]))}async pollHttpCommand(e){await this.pollCommandState(e),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(e,C=1e4,H=100){let V=Date.now()+C;for(;Date.now()<V;){let r=await fetch("api/v1/state");if(!r.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await r.json());let L=this.state.command_records?.[e]?.status;if(L==="terminal")return;if(L==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(i=>setTimeout(i,H))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.directMode){this.socket=null,Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());return}if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let e=new WebSocket(o6());this.socket=e,e.addEventListener("open",()=>{this.setConnection("replaying"),e.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),e.addEventListener("message",C=>this.receive(JSON.parse(C.data))),e.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let H of this.pending.values())H.sent&&(this.uncertainCommandId=H.commandId),H.reject(new Error(H.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let C=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),C)})}async loadHttpBaseline(){if(this.httpReadPromise)return this.httpReadPromise;if(!this.shouldReconnect||this.httpAuthorizationFailed)return;let e=this.httpReadEpoch,C=new AbortController;this.httpReadController=C;let H=!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&this.connection==="connected"&&!this.replayPending,V=setTimeout(()=>C.abort(),5e3);return this.httpReadPromise=(async()=>{await Promise.resolve();try{if(this.directMode&&!this.directCsrf){let i=await fetch(new URL("api/session",Y()),{cache:"no-store",signal:C.signal});if([401,403].includes(i.status))throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!i.ok)throw new Error("Could not refresh the protected browser session.");let o=await i.json();if(typeof o.csrf!="string"||!o.csrf)throw new Error("Protected browser session is unavailable.");if(!this.shouldReconnect||e!==this.httpReadEpoch)return;this.directCsrf=o.csrf}let r=await fetch(new URL("api/v1/state",Y()),{cache:"no-store",signal:C.signal});if(r.status===401||r.status===403)throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!r.ok)throw new Error("Could not refresh HA Ops state.");let L=await r.json();if(!this.shouldReconnect||e!==this.httpReadEpoch||!this.applyBaseline(L))return;(this.directMode||!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&(this.replayPending=!1,this.setConnection("http"))}catch(r){if(!this.shouldReconnect||e!==this.httpReadEpoch)return;this.rollbackObservationError=r.message,H&&this.socket?.readyState===window.WebSocket.OPEN&&!this.httpAuthorizationFailed?(this.clientError=r.message,this.requestUpdate()):this.markUnknown(r),this.rollbackReceipt&&!this.rollbackReceipt.settled&&(this.rollbackReceipt={...this.rollbackReceipt,kind:"unknown",message:this.httpAuthorizationFailed?r.message:"Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."})}finally{clearTimeout(V),this.httpReadController===C&&(this.httpReadController=null),this.httpReadPromise=null,this.scheduleHttpPoll()}})(),this.httpReadPromise}scheduleHttpPoll(e=2e3){if(this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.httpPollTimer=null,!this.shouldReconnect||this.httpAuthorizationFailed)return;let C=this.rollbackRequest&&!this.rollbackRequest.observationSettled&&!this.rollbackRequest.superseded;!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&!C||(this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null,this.loadHttpBaseline()},e))}receive(e){if(e.type==="ready"||e.type==="replay"){if(!this.applyBaseline(e))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let C of this.queuedFrames.splice(0))this.receive(C);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(e.type)){this.queuedFrames.push(e);return}if(e.type==="state_patch"&&this.applyPatch(e),e.type==="state"&&this.applyBaseline(e),e.type==="result"&&e.id&&this.pending.has(e.id)){let C=this.pending.get(e.id);this.pending.delete(e.id),C.resolve(e)}}applyBaseline(e){if(!e.state)return!1;if(e.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let C=Number(e.revision??e.state_revision??e.state.state_revision??0);return!Number.isSafeInteger(C)||C<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):C<this.revision?!1:(A=Object.fromEntries(Object.entries(A4).map(([H,V])=>[H,e.text?.[V]||V])),A.catalog=e.text||{},this.view=e.view||{},!this.clientVersion&&A1(e.backend_version)&&(this.clientVersion=String(e.backend_version)),this.observeBackendVersion(e.backend_version),this.state=v4(structuredClone(e.state)),!this.httpAuthorizationFailed&&(!this.rollbackRequest||this.clientError===this.rollbackRequest.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),this.reconcileAcceptedCommand(),this.revision=C,!0)}applyPatch(e){if(e.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(e.backend_version);let C=Number(e.base_revision),H=Number(e.revision);if(!(H<=this.revision)){if(e.state_complete===!0){this.applyBaseline({...e,state:e.patch});return}if(C!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=v4({...this.state,...e.patch||{}}),e.view&&(this.view=e.view),this.reconcileAcceptedCommand(),e.text&&(A=Object.fromEntries(Object.entries(A4).map(([V,r])=>[V,e.text[r]||r])),A.catalog=e.text),this.revision=H}}observeBackendVersion(e){if(A1(e)&&A1(this.backendVersion)&&String(e)!==this.backendVersion&&this.forgetCommandIntent(),!A1(e)||!A1(this.clientVersion)){this.backendVersion=A1(e)?String(e):this.backendVersion,this.versionMismatchOpen=!1;return}let C=String(e);this.backendVersion=C,this.versionMismatchOpen=C!==this.clientVersion&&this.acknowledgedBackendVersion!==C}versionMismatchMessage(){let e=this.backendVersion||"";return(A.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",e)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{A1(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(e=>["accepted","running","failed_unknown"].includes(e.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){this.updateRollbackReceipt();let e=this.rollbackRequest?.id,C=this.commandIntent;if(C&&C.id!==e){let V=this.state.command_records?.[C.id];V&&V.command!==C.command||!V&&C.recordSeen?this.forgetCommandIntent():V?.status==="terminal"?this.commandIntent=null:V&&(C.recordSeen=!0)}if(this.uncertainCommandId&&this.uncertainCommandId!==e){let V=this.state.command_records?.[this.uncertainCommandId];V?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(V?.status==="accepted"||V?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId||this.acceptedCommandId===e)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}previewTemplate(){let e=a6(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete"]);return n`${this.renderDeletedPreview(e)}${this.renderRetainedPreview(e)}`}renderDeletedPreview(e){if(this.state.deleted_devices_pending_confirmation){let a=u4(this.state,"deleted_devices_pending"),M=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),s=(A.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",a),d=(A.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",a).replace("{count}",String(M)).replace(/^\s*-\s*/,""),u=this.state.deleted_devices_pending_tree,b=this.state.deleted_devices_pending_tree_error||"",v=A.pendingDiffUnavailable||"Pending diff unavailable: {error}";return n`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${s}</h2>
          <p>${this.state.last_message||A.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${d}</p>
          <p>${A.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${u?h4(u):n`<p>${v.replace("{error}",b)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",A.confirmChanges||"Confirm Changes",{disabled:this.directMode||this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",A.revertDeletedDevices||"Revert Changes",{disabled:this.directMode||this.isRunning()})}
          </div></div>
        </section>
      `}let C=this.state.last_deleted_devices_rows||[],H=this.state.last_deleted_devices_tree,V=Number(this.state.last_deleted_devices_count||0);if(!(!!this.state.last_deleted_devices_generated_at||e&&this.state.last_action==="deleted_devices_preview"))return l;let L=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!V||!this.state.last_deleted_devices_fingerprint,i=u4(this.state),o=A.confirmDeletedDevicesDelete.replace("{entries}",i);return n`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${A.deletedDevicesPreview}</h2>
        <p>${A.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${H?h4(H):M6(C)}</div>
        ${V>0?n`
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_delete",A.removeDeletedEntries,{disabled:L,confirm:o,theme:"primary"})}
          </div></div>
        `:l}
      </section>
    `}renderRetainedPreview(e){let C=this.state.last_retained_devices_rows||[],H=C.filter(L=>L.selected).map(L=>L.identity);if(!(!!this.state.last_retained_devices_generated_at||e&&this.state.last_action==="retained_devices_preview"))return l;let r=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!C.length||!this.state.last_retained_devices_fingerprint;return n`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${A.retainedDevicesPreview}</h2>
        <p class="muted">${A.retainedPreviewNotice}</p>
        <p class="muted">${A.retainedDeleteNotice}</p>
        <p>${A.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${s6(C,r,(L,i)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:L,selected:i}))}</div>
          ${C.length?n`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",A.deleteRetainedDevices,{disabled:r||!H.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:H},confirm:A.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:l}
      </section>
    `}markUnknown(e){this.setConnection("unknown"),this.clientError=e.message,this.requestUpdate()}handleCommandError(e){let C=e?.message||String(e);if(C.includes("unknown")||C.includes("Connection state")||C.includes("WebSocket unavailable")||C.includes("disconnect")){this.markUnknown(new Error(C));return}this.clientError=C,this.updateStatusBadge()}setConnection(e){["connecting","reconnecting","unknown"].includes(e)&&this.forgetCommandIntent(),e!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=e,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};customElements.define("ha-ops-app",W3);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
lit-html/directive.js:
lit-html/async-directive.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@vaadin/component-base/src/async.js:
  (**
   * @license
   * Copyright (c) 2017 The Polymer Project Authors. All rights reserved.
   * This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
   * The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
   * The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
   * Code distributed by Google as part of the polymer project is also
   * subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
   *)

@vaadin/component-base/src/debounce.js:
@vaadin/component-base/src/gestures.js:
  (**
  @license
  Copyright (c) 2017 The Polymer Project Authors. All rights reserved.
  This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
  The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
  The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
  Code distributed by Google as part of the polymer project is also
  subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
  *)

@vaadin/lit-renderer/src/lit-renderer.js:
@vaadin/grid/src/vaadin-grid-helpers.js:
@vaadin/grid/src/vaadin-grid-column-mixin.js:
@vaadin/grid/src/vaadin-grid-column.js:
@vaadin/grid/src/styles/vaadin-grid-base-styles.js:
@vaadin/grid/src/vaadin-grid-a11y-mixin.js:
@vaadin/grid/src/vaadin-grid-active-item-mixin.js:
@vaadin/grid/src/vaadin-grid-array-data-provider-mixin.js:
@vaadin/grid/src/vaadin-grid-column-auto-width-mixin.js:
@vaadin/grid/src/vaadin-grid-column-reordering-mixin.js:
@vaadin/grid/src/vaadin-grid-column-resizing-mixin.js:
@vaadin/grid/src/vaadin-grid-data-provider-mixin.js:
@vaadin/grid/src/vaadin-grid-drag-and-drop-mixin.js:
@vaadin/grid/src/vaadin-grid-dynamic-columns-mixin.js:
@vaadin/grid/src/vaadin-grid-event-context-mixin.js:
@vaadin/grid/src/vaadin-grid-filter-mixin.js:
@vaadin/grid/src/vaadin-grid-keyboard-navigation-mixin.js:
@vaadin/grid/src/vaadin-grid-resize-mixin.js:
@vaadin/grid/src/vaadin-grid-row-details-mixin.js:
@vaadin/grid/src/vaadin-grid-scroll-mixin.js:
@vaadin/grid/src/vaadin-grid-selection-mixin.js:
@vaadin/grid/src/vaadin-grid-sort-mixin.js:
@vaadin/grid/src/vaadin-grid-styling-mixin.js:
@vaadin/grid/src/vaadin-grid-mixin.js:
@vaadin/grid/src/vaadin-grid.js:
@vaadin/grid/src/styles/vaadin-grid-tree-toggle-base-styles.js:
@vaadin/grid/src/vaadin-grid-tree-toggle-mixin.js:
@vaadin/grid/src/vaadin-grid-tree-toggle.js:
  (**
   * @license
   * Copyright (c) 2016 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/grid/src/lit/renderer-directives.js:
@vaadin/grid/src/lit/column-renderer-directives.js:
@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js:
@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js:
@vaadin/component-base/src/styles/style-props.js:
@vaadin/button/src/styles/vaadin-button-base-styles.js:
@vaadin/button/src/vaadin-button-mixin.js:
@vaadin/button/src/vaadin-button.js:
@vaadin/checkbox/src/styles/vaadin-checkbox-base-styles.js:
@vaadin/checkbox/src/vaadin-checkbox-mixin.js:
@vaadin/checkbox/src/vaadin-checkbox.js:
@vaadin/overlay/src/vaadin-overlay-focus-mixin.js:
@vaadin/overlay/src/vaadin-overlay-stack-mixin.js:
@vaadin/overlay/src/vaadin-overlay-mixin.js:
@vaadin/overlay/src/styles/vaadin-overlay-base-styles.js:
@vaadin/dialog/src/styles/vaadin-dialog-overlay-base-styles.js:
@vaadin/dialog/src/vaadin-dialog-size-mixin.js:
@vaadin/progress-bar/src/styles/vaadin-progress-bar-base-styles.js:
@vaadin/progress-bar/src/vaadin-progress-mixin.js:
@vaadin/progress-bar/src/vaadin-progress-bar.js:
@vaadin/item/src/styles/vaadin-item-base-styles.js:
@vaadin/item/src/vaadin-item-mixin.js:
@vaadin/select/src/vaadin-select-item.js:
@vaadin/a11y-base/src/list-mixin.js:
@vaadin/list-box/src/styles/vaadin-list-box-base-styles.js:
@vaadin/select/src/vaadin-select-list-box.js:
@vaadin/select/src/styles/vaadin-select-overlay-base-styles.js:
@vaadin/overlay/src/vaadin-overlay-position-mixin.js:
@vaadin/select/src/vaadin-select-overlay-mixin.js:
@vaadin/select/src/vaadin-select-overlay.js:
@vaadin/select/src/styles/vaadin-select-value-button-base-styles.js:
@vaadin/select/src/vaadin-select-value-button.js:
@vaadin/select/src/styles/vaadin-select-base-styles.js:
@vaadin/select/src/vaadin-select-base-mixin.js:
@vaadin/select/src/vaadin-select.js:
@vaadin/text-field/src/vaadin-text-field.js:
  (**
   * @license
   * Copyright (c) 2017 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

lit-html/directives/class-map.js:
lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@vaadin/a11y-base/src/styles/sr-only-styles.js:
@vaadin/component-base/src/define.js:
@vaadin/component-base/src/dom-utils.js:
@vaadin/component-base/src/dir-mixin.js:
@vaadin/component-base/src/element-mixin.js:
@vaadin/component-base/src/polylit-mixin.js:
@vaadin/vaadin-themable-mixin/src/css-property-observer.js:
@vaadin/vaadin-themable-mixin/src/css-utils.js:
@vaadin/vaadin-themable-mixin/src/lumo-injector.js:
@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js:
@vaadin/component-base/src/unique-id-utils.js:
@vaadin/component-base/src/slot-controller.js:
@vaadin/a11y-base/src/disabled-mixin.js:
@vaadin/a11y-base/src/keyboard-mixin.js:
@vaadin/a11y-base/src/active-mixin.js:
@vaadin/a11y-base/src/focus-utils.js:
@vaadin/a11y-base/src/focus-mixin.js:
@vaadin/a11y-base/src/tabindex-mixin.js:
@vaadin/field-base/src/styles/checkable-base-styles.js:
@vaadin/field-base/src/styles/field-base-styles.js:
@vaadin/a11y-base/src/delegate-focus-mixin.js:
@vaadin/component-base/src/slot-styles-mixin.js:
@vaadin/component-base/src/delegate-state-mixin.js:
@vaadin/field-base/src/input-mixin.js:
@vaadin/field-base/src/checked-mixin.js:
@vaadin/a11y-base/src/field-aria-controller.js:
@vaadin/field-base/src/error-controller.js:
@vaadin/field-base/src/helper-controller.js:
@vaadin/field-base/src/label-controller.js:
@vaadin/field-base/src/label-mixin.js:
@vaadin/field-base/src/validate-mixin.js:
@vaadin/field-base/src/field-mixin.js:
@vaadin/field-base/src/input-controller.js:
@vaadin/field-base/src/labelled-input-controller.js:
@vaadin/component-base/src/browser-utils.js:
@vaadin/a11y-base/src/focus-restoration-controller.js:
@vaadin/a11y-base/src/focus-trap-controller.js:
@vaadin/component-base/src/virtualizer-iron-list-adapter.js:
@vaadin/component-base/src/data-provider-controller/cache.js:
@vaadin/component-base/src/data-provider-controller/helpers.js:
@vaadin/component-base/src/data-provider-controller/data-provider-controller.js:
@vaadin/component-base/src/dir-utils.js:
@vaadin/component-base/src/overflow-controller.js:
@vaadin/input-container/src/styles/vaadin-input-container-base-styles.js:
@vaadin/input-container/src/vaadin-input-container.js:
@vaadin/field-base/src/styles/button-base-styles.js:
@vaadin/field-base/src/styles/input-field-shared-styles.js:
@vaadin/component-base/src/media-query-controller.js:
@vaadin/field-base/src/clear-button-mixin.js:
@vaadin/field-base/src/input-constraints-mixin.js:
@vaadin/field-base/src/input-control-mixin.js:
@vaadin/field-base/src/input-field-mixin.js:
@vaadin/text-field/src/vaadin-text-field-mixin.js:
  (**
   * @license
   * Copyright (c) 2021 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/vaadin-usage-statistics/vaadin-usage-statistics-collect.js:
  (*! vaadin-dev-mode:start
    (function () {
  'use strict';
  
  var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function (obj) {
    return typeof obj;
  } : function (obj) {
    return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
  };
  
  var classCallCheck = function (instance, Constructor) {
    if (!(instance instanceof Constructor)) {
      throw new TypeError("Cannot call a class as a function");
    }
  };
  
  var createClass = function () {
    function defineProperties(target, props) {
      for (var i = 0; i < props.length; i++) {
        var descriptor = props[i];
        descriptor.enumerable = descriptor.enumerable || false;
        descriptor.configurable = true;
        if ("value" in descriptor) descriptor.writable = true;
        Object.defineProperty(target, descriptor.key, descriptor);
      }
    }
  
    return function (Constructor, protoProps, staticProps) {
      if (protoProps) defineProperties(Constructor.prototype, protoProps);
      if (staticProps) defineProperties(Constructor, staticProps);
      return Constructor;
    };
  }();
  
  var getPolymerVersion = function getPolymerVersion() {
    return window.Polymer && window.Polymer.version;
  };
  
  var StatisticsGatherer = function () {
    function StatisticsGatherer(logger) {
      classCallCheck(this, StatisticsGatherer);
  
      this.now = new Date().getTime();
      this.logger = logger;
    }
  
    createClass(StatisticsGatherer, [{
      key: 'frameworkVersionDetectors',
      value: function frameworkVersionDetectors() {
        return {
          'Flow': function Flow() {
            if (window.Vaadin && window.Vaadin.Flow && window.Vaadin.Flow.clients) {
              var flowVersions = Object.keys(window.Vaadin.Flow.clients).map(function (key) {
                return window.Vaadin.Flow.clients[key];
              }).filter(function (client) {
                return client.getVersionInfo;
              }).map(function (client) {
                return client.getVersionInfo().flow;
              });
              if (flowVersions.length > 0) {
                return flowVersions[0];
              }
            }
          },
          'Vaadin Framework': function VaadinFramework() {
            if (window.vaadin && window.vaadin.clients) {
              var frameworkVersions = Object.values(window.vaadin.clients).filter(function (client) {
                return client.getVersionInfo;
              }).map(function (client) {
                return client.getVersionInfo().vaadinVersion;
              });
              if (frameworkVersions.length > 0) {
                return frameworkVersions[0];
              }
            }
          },
          'AngularJs': function AngularJs() {
            if (window.angular && window.angular.version && window.angular.version) {
              return window.angular.version.full;
            }
          },
          'Angular': function Angular() {
            if (window.ng) {
              var tags = document.querySelectorAll("[ng-version]");
              if (tags.length > 0) {
                return tags[0].getAttribute("ng-version");
              }
              return "Unknown";
            }
          },
          'Backbone.js': function BackboneJs() {
            if (window.Backbone) {
              return window.Backbone.VERSION;
            }
          },
          'React': function React() {
            var reactSelector = '[data-reactroot], [data-reactid]';
            if (!!document.querySelector(reactSelector)) {
              // React does not publish the version by default
              return "unknown";
            }
          },
          'Ember': function Ember() {
            if (window.Em && window.Em.VERSION) {
              return window.Em.VERSION;
            } else if (window.Ember && window.Ember.VERSION) {
              return window.Ember.VERSION;
            }
          },
          'jQuery': function (_jQuery) {
            function jQuery() {
              return _jQuery.apply(this, arguments);
            }
  
            jQuery.toString = function () {
              return _jQuery.toString();
            };
  
            return jQuery;
          }(function () {
            if (typeof jQuery === 'function' && jQuery.prototype.jquery !== undefined) {
              return jQuery.prototype.jquery;
            }
          }),
          'Polymer': function Polymer() {
            var version = getPolymerVersion();
            if (version) {
              return version;
            }
          },
          'LitElement': function LitElement() {
            var version = window.litElementVersions && window.litElementVersions[0];
            if (version) {
              return version;
            }
          },
          'LitHtml': function LitHtml() {
            var version = window.litHtmlVersions && window.litHtmlVersions[0];
            if (version) {
              return version;
            }
          },
          'Vue.js': function VueJs() {
            if (window.Vue) {
              return window.Vue.version;
            }
          }
        };
      }
    }, {
      key: 'getUsedVaadinElements',
      value: function getUsedVaadinElements(elements) {
        var version = getPolymerVersion();
        var elementClasses = void 0;
        // NOTE: In case you edit the code here, YOU MUST UPDATE any statistics reporting code in Flow.
        // Check all locations calling the method getEntries() in
        // https://github.com/vaadin/flow/blob/master/flow-server/src/main/java/com/vaadin/flow/internal/UsageStatistics.java#L106
        // Currently it is only used by BootstrapHandler.
        if (version && version.indexOf('2') === 0) {
          // Polymer 2: components classes are stored in window.Vaadin
          elementClasses = Object.keys(window.Vaadin).map(function (c) {
            return window.Vaadin[c];
          }).filter(function (c) {
            return c.is;
          });
        } else {
          // Polymer 3: components classes are stored in window.Vaadin.registrations
          elementClasses = window.Vaadin.registrations || [];
        }
        elementClasses.forEach(function (klass) {
          var version = klass.version ? klass.version : "0.0.0";
          elements[klass.is] = { version: version };
        });
      }
    }, {
      key: 'getUsedVaadinThemes',
      value: function getUsedVaadinThemes(themes) {
        ['Lumo', 'Material'].forEach(function (themeName) {
          var theme;
          var version = getPolymerVersion();
          if (version && version.indexOf('2') === 0) {
            // Polymer 2: themes are stored in window.Vaadin
            theme = window.Vaadin[themeName];
          } else {
            // Polymer 3: themes are stored in custom element registry
            theme = customElements.get('vaadin-' + themeName.toLowerCase() + '-styles');
          }
          if (theme && theme.version) {
            themes[themeName] = { version: theme.version };
          }
        });
      }
    }, {
      key: 'getFrameworks',
      value: function getFrameworks(frameworks) {
        var detectors = this.frameworkVersionDetectors();
        Object.keys(detectors).forEach(function (framework) {
          var detector = detectors[framework];
          try {
            var version = detector();
            if (version) {
              frameworks[framework] = { version: version };
            }
          } catch (e) {}
        });
      }
    }, {
      key: 'gather',
      value: function gather(storage) {
        var storedStats = storage.read();
        var gatheredStats = {};
        var types = ["elements", "frameworks", "themes"];
  
        types.forEach(function (type) {
          gatheredStats[type] = {};
          if (!storedStats[type]) {
            storedStats[type] = {};
          }
        });
  
        var previousStats = JSON.stringify(storedStats);
  
        this.getUsedVaadinElements(gatheredStats.elements);
        this.getFrameworks(gatheredStats.frameworks);
        this.getUsedVaadinThemes(gatheredStats.themes);
  
        var now = this.now;
        types.forEach(function (type) {
          var keys = Object.keys(gatheredStats[type]);
          keys.forEach(function (key) {
            if (!storedStats[type][key] || _typeof(storedStats[type][key]) != _typeof({})) {
              storedStats[type][key] = { firstUsed: now };
            }
            // Discards any previously logged version number
            storedStats[type][key].version = gatheredStats[type][key].version;
            storedStats[type][key].lastUsed = now;
          });
        });
  
        var newStats = JSON.stringify(storedStats);
        storage.write(newStats);
        if (newStats != previousStats && Object.keys(storedStats).length > 0) {
          this.logger.debug("New stats: " + newStats);
        }
      }
    }]);
    return StatisticsGatherer;
  }();
  
  var StatisticsStorage = function () {
    function StatisticsStorage(key) {
      classCallCheck(this, StatisticsStorage);
  
      this.key = key;
    }
  
    createClass(StatisticsStorage, [{
      key: 'read',
      value: function read() {
        var localStorageStatsString = localStorage.getItem(this.key);
        try {
          return JSON.parse(localStorageStatsString ? localStorageStatsString : '{}');
        } catch (e) {
          return {};
        }
      }
    }, {
      key: 'write',
      value: function write(data) {
        localStorage.setItem(this.key, data);
      }
    }, {
      key: 'clear',
      value: function clear() {
        localStorage.removeItem(this.key);
      }
    }, {
      key: 'isEmpty',
      value: function isEmpty() {
        var storedStats = this.read();
        var empty = true;
        Object.keys(storedStats).forEach(function (key) {
          if (Object.keys(storedStats[key]).length > 0) {
            empty = false;
          }
        });
  
        return empty;
      }
    }]);
    return StatisticsStorage;
  }();
  
  var StatisticsSender = function () {
    function StatisticsSender(url, logger) {
      classCallCheck(this, StatisticsSender);
  
      this.url = url;
      this.logger = logger;
    }
  
    createClass(StatisticsSender, [{
      key: 'send',
      value: function send(data, errorHandler) {
        var logger = this.logger;
  
        if (navigator.onLine === false) {
          logger.debug("Offline, can't send");
          errorHandler();
          return;
        }
        logger.debug("Sending data to " + this.url);
  
        var req = new XMLHttpRequest();
        req.withCredentials = true;
        req.addEventListener("load", function () {
          // Stats sent, nothing more to do
          logger.debug("Response: " + req.responseText);
        });
        req.addEventListener("error", function () {
          logger.debug("Send failed");
          errorHandler();
        });
        req.addEventListener("abort", function () {
          logger.debug("Send aborted");
          errorHandler();
        });
        req.open("POST", this.url);
        req.setRequestHeader("Content-Type", "application/json");
        req.send(data);
      }
    }]);
    return StatisticsSender;
  }();
  
  var StatisticsLogger = function () {
    function StatisticsLogger(id) {
      classCallCheck(this, StatisticsLogger);
  
      this.id = id;
    }
  
    createClass(StatisticsLogger, [{
      key: '_isDebug',
      value: function _isDebug() {
        return localStorage.getItem("vaadin." + this.id + ".debug");
      }
    }, {
      key: 'debug',
      value: function debug(msg) {
        if (this._isDebug()) {
          console.info(this.id + ": " + msg);
        }
      }
    }]);
    return StatisticsLogger;
  }();
  
  var UsageStatistics = function () {
    function UsageStatistics() {
      classCallCheck(this, UsageStatistics);
  
      this.now = new Date();
      this.timeNow = this.now.getTime();
      this.gatherDelay = 10; // Delay between loading this file and gathering stats
      this.initialDelay = 24 * 60 * 60;
  
      this.logger = new StatisticsLogger("statistics");
      this.storage = new StatisticsStorage("vaadin.statistics.basket");
      this.gatherer = new StatisticsGatherer(this.logger);
      this.sender = new StatisticsSender("https://tools.vaadin.com/usage-stats/submit", this.logger);
    }
  
    createClass(UsageStatistics, [{
      key: 'maybeGatherAndSend',
      value: function maybeGatherAndSend() {
        var _this = this;
  
        if (localStorage.getItem(UsageStatistics.optOutKey)) {
          return;
        }
        this.gatherer.gather(this.storage);
        setTimeout(function () {
          _this.maybeSend();
        }, this.gatherDelay * 1000);
      }
    }, {
      key: 'lottery',
      value: function lottery() {
        return true;
      }
    }, {
      key: 'currentMonth',
      value: function currentMonth() {
        return this.now.getYear() * 12 + this.now.getMonth();
      }
    }, {
      key: 'maybeSend',
      value: function maybeSend() {
        var firstUse = Number(localStorage.getItem(UsageStatistics.firstUseKey));
        var monthProcessed = Number(localStorage.getItem(UsageStatistics.monthProcessedKey));
  
        if (!firstUse) {
          // Use a grace period to avoid interfering with tests, incognito mode etc
          firstUse = this.timeNow;
          localStorage.setItem(UsageStatistics.firstUseKey, firstUse);
        }
  
        if (this.timeNow < firstUse + this.initialDelay * 1000) {
          this.logger.debug("No statistics will be sent until the initial delay of " + this.initialDelay + "s has passed");
          return;
        }
        if (this.currentMonth() <= monthProcessed) {
          this.logger.debug("This month has already been processed");
          return;
        }
        localStorage.setItem(UsageStatistics.monthProcessedKey, this.currentMonth());
        // Use random sampling
        if (this.lottery()) {
          this.logger.debug("Congratulations, we have a winner!");
        } else {
          this.logger.debug("Sorry, no stats from you this time");
          return;
        }
  
        this.send();
      }
    }, {
      key: 'send',
      value: function send() {
        // Ensure we have the latest data
        this.gatherer.gather(this.storage);
  
        // Read, send and clean up
        var data = this.storage.read();
        data["firstUse"] = Number(localStorage.getItem(UsageStatistics.firstUseKey));
        data["usageStatisticsVersion"] = UsageStatistics.version;
        var info = 'This request contains usage statistics gathered from the application running in development mode. \n\nStatistics gathering is automatically disabled and excluded from production builds.\n\nFor details and to opt-out, see https://github.com/vaadin/vaadin-usage-statistics.\n\n\n\n';
        var self = this;
        this.sender.send(info + JSON.stringify(data), function () {
          // Revert the 'month processed' flag
          localStorage.setItem(UsageStatistics.monthProcessedKey, self.currentMonth() - 1);
        });
      }
    }], [{
      key: 'version',
      get: function get$1() {
        return '2.1.2';
      }
    }, {
      key: 'firstUseKey',
      get: function get$1() {
        return 'vaadin.statistics.firstuse';
      }
    }, {
      key: 'monthProcessedKey',
      get: function get$1() {
        return 'vaadin.statistics.monthProcessed';
      }
    }, {
      key: 'optOutKey',
      get: function get$1() {
        return 'vaadin.statistics.optout';
      }
    }]);
    return UsageStatistics;
  }();
  
  try {
    window.Vaadin = window.Vaadin || {};
    window.Vaadin.usageStatsChecker = window.Vaadin.usageStatsChecker || new UsageStatistics();
    window.Vaadin.usageStatsChecker.maybeGatherAndSend();
  } catch (e) {
    // Intentionally ignored as this is not a problem in the app being developed
  }
  
  }());
  
    vaadin-dev-mode:end **)

@vaadin/component-base/src/path-utils.js:
@vaadin/component-base/src/slot-observer.js:
@vaadin/a11y-base/src/aria-id-reference.js:
@vaadin/select/src/button-controller.js:
  (**
   * @license
   * Copyright (c) 2023 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/css-utils.js:
@vaadin/details/src/styles/vaadin-details-summary-base-styles.js:
  (**
   * @license
   * Copyright (c) 2025 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/warnings.js:
@vaadin/vaadin-themable-mixin/src/lumo-modules.js:
@vaadin/component-base/src/virtualizer.js:
@vaadin/grid/src/array-data-provider.js:
  (**
   * @license
   * Copyright (c) 2000 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/badge/src/styles/vaadin-badge-base-styles.js:
@vaadin/badge/src/vaadin-badge.js:
  (**
   * @license
   * Copyright (c) 2026 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/tooltip-controller.js:
@vaadin/a11y-base/src/announce.js:
@vaadin/component-base/src/slot-child-observe-controller.js:
@vaadin/a11y-base/src/keyboard-direction-mixin.js:
  (**
   * @license
   * Copyright (c) 2022 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/overlay/src/vaadin-overlay-utils.js:
  (**
   * @license
   * Copyright (c) 2024 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/confirm-dialog/src/styles/vaadin-confirm-dialog-overlay-base-styles.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog-overlay.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog-mixin.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog.js:
  (**
   * @license
   * Copyright (c) 2018 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/details/src/vaadin-details-summary.js:
@vaadin/details/src/content-controller.js:
@vaadin/details/src/collapsible-mixin.js:
@vaadin/details/src/summary-controller.js:
@vaadin/details/src/vaadin-details-base-mixin.js:
@vaadin/details/src/vaadin-details.js:
  (**
   * @license
   * Copyright (c) 2019 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/iron-list-core.js:
  (**
   * @license
   * Copyright (c) 2016 The Polymer Project Authors. All rights reserved.
   * This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
   * The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
   * The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
   * Code distributed by Google as part of the polymer project is also
   * subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
   *)
*/
