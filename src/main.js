import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'


// Sugar coated class-based syntax helps with scalability, maintainability and 
// code organization. JS usually avoids this because of the redundant nature
// of frontend development.
class App {

    // 1. SOP is usually overriden in JS since theoretically most
    // UIs don't exactly need systems to encapsulate properties
    // or do so implicitly (Eg: internal component state in react )
    // 2. Private ergonomics in a class is native part of JS
    // and variables preceding # are already marked private
    // 3. Tradeoff: Implementation time vs technical debt
    #threejs_ = null
    #camera_ = null
    #scene_ = null
    #clock_ = new THREE.Clock(true)
    #controls_ = null
    #mesh_ = null

    constructor(){
        
    }

    #raf_(){
        requestAnimationFrame(() => {
            this.#step_(this.#clock_.getDelta())
            this.#render_()
            this.#raf_()

        })
    }

    #onWindowResize_(){
        const canvas = this.#threejs_.domElement
        const dpr = window.devicePixelRatio
        const w = window.innerWidth
        const h = window.innerHeight
        const aspect = w/h

        canvas.style.width = w + 'px'
        canvas.style.height = h + 'px'
        this.#threejs_.setSize(w*dpr,h*dpr, false)
        // this.#threejs_.setPixelRatio(dpr)

        this.#camera_.aspect = aspect
        this.#camera_.updateProjectionMatrix()
    }

    async initialize(){
        this.#clock_ = new THREE.Clock(true)
        window.addEventListener("resize", () => this.#onWindowResize_(), false)
        await this.#setupProject_()
        this.#raf_()
    }

    

    #step_(timeElapsed){
        // state updates
        // this.#mesh_.rotation.y += timeElapsed
    }

    #render_(){
        this.#threejs_.render(this.#scene_, this.#camera_)
    }

    async #setupProject_(){
        this.#threejs_ = new THREE.WebGLRenderer({
            canvas: document.getElementById("threejs")
        })
        this.#threejs_.setSize(window.innerWidth,window.innerHeight)
        
            
        document.body.appendChild(this.#threejs_.domElement)
        
        const fov = 60
        const aspect = window.innerWidth/window.innerHeight
        const near = 0.1
        const far = 1000
    
        this.#camera_ = new THREE.PerspectiveCamera(fov, aspect, near, far)
        this.#camera_.position.z = 5


        this.#controls_ = new OrbitControls(this.#camera_, this.#threejs_.domElement)
        this.#controls_.target.set(0,0,0)
        this.#controls_.update()


        this.#scene_ = new THREE.Scene()
    
        this.#mesh_ = new THREE.Mesh(
            new THREE.BoxGeometry(),
            new THREE.MeshBasicMaterial({
                color: 0xff0000,
                wireframe: true
            })
        )
        this.#scene_.add(this.#mesh_)
    }

    
}
const app = new App()
app.initialize()

// Render loops:
// 1. State Updates
// 2. Rendering, after state update

// Frame deltas:
// deltaTime, timeElapsed etc. (time b/w each frame)
// Used in updates and calculations

// Scene graphs:
// 1. Tree-based structures
// 2. Forms transform heirarchy