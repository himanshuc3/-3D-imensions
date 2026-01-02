import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import Stats from 'three/addons/libs/stats.module.js'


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
    #sun_ = null
    #orbits_ = []
    #redMat_ = null
    #stats_ = null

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

    #createSolarSystem3_(planets){

        const sunGeo = new THREE.SphereGeometry(40,32,32)
        const sunMat = new THREE.MeshBasicMaterial({color: 0xffff00})

        this.#sun_ = new THREE.Mesh(sunGeo, sunMat)
        this.#scene_.add(this.#sun_)
        console.log(planets)
        for(let i=0;i<planets.length;i++){
            const planetData = planets[i]
            const geo = new THREE.SphereGeometry(planetData.size,32,32)
            const mat = new THREE.MeshBasicMaterial({color: planetData.color})
            const planet = new THREE.Mesh(geo, mat)
            planet.position.set(planetData.distance, 0,0)

            for(let j=0;j<planetData.moons.length;++j){
                const moonData = planetData.moons[j]
                
                const geo = new THREE.SphereGeometry(moonData.size, 32,32)
                const mat = new THREE.MeshBasicMaterial({color: moonData.color})
                const moon = new THREE.Mesh(geo, mat)
                moon.position.set(moonData.distance,0,0)

                const moonOrbit = new THREE.Group()
                moonOrbit.add(moon)

                planet.add(moonOrbit)

                this.#orbits_.push({target: moonOrbit, speed: moonData.speed})


            }

            const planetOrbit = new THREE.Group()
            planetOrbit.add(planet)
            this.#orbits_.push({target: planetOrbit, speed: planetData.speed})
            this.#sun_.add(planetOrbit)
        }

        // const moonGeo = new THREE.SphereGeometry(1,32,32)
        // const moonMat = new THREE.MeshBasicMaterial({color: 0x888888})
        // const moon = new THREE.Mesh(moonGeo,moonMat)
        // moon.position.set(8,0,0)

        // this.#moonOrbit_ = new THREE.Group()
        // this.#moonOrbit_.add(moon)
        // this.#moonOrbit_.rotateX(0.5)

        // const earthGeo = new THREE.SphereGeometry(5,32,32)
        // const earthMat = new THREE.MeshBasicMaterial({color: 0x0000ff})
        // this.#earth_ = new THREE.Mesh(earthGeo, earthMat)
        // this.#earth_.position.set(60,0,0)
        // this.#earth_.add(this.#moonOrbit_)

        // this.#earthOrbit_ = new THREE.Group()
        // this.#earthOrbit_.add(this.#earth_)
        this.#scene_.add(this.#sun_)

       
    }

    // #createSolarSystem2_(){

    //     const moonGeo = new THREE.SphereGeometry(1,32,32)
    //     const moonMat = new THREE.MeshBasicMaterial({color: 0x888888})
    //     const moon = new THREE.Mesh(moonGeo,moonMat)
    //     moon.position.set(8,0,0)

    //     this.#moonOrbit_ = new THREE.Group()
    //     this.#moonOrbit_.add(moon)
    //     this.#moonOrbit_.rotateX(0.5)

    //     const earthGeo = new THREE.SphereGeometry(5,32,32)
    //     const earthMat = new THREE.MeshBasicMaterial({color: 0x0000ff})
    //     this.#earth_ = new THREE.Mesh(earthGeo, earthMat)
    //     this.#earth_.position.set(60,0,0)
    //     this.#earth_.add(this.#moonOrbit_)

    //     this.#earthOrbit_ = new THREE.Group()
    //     this.#earthOrbit_.add(this.#earth_)

    //     const sunGeo = new THREE.SphereGeometry(40,32,32)
    //     const sunMat = new THREE.MeshBasicMaterial({color: 0xffff00})

    //     this.#sun_ = new THREE.Mesh(sunGeo, sunMat)
    //     this.#sun_.add(this.#earthOrbit_)
    //     this.#scene_.add(this.#sun_)
    // }


    // #createSolarSystem1_(){

    //     const moonGeo = new THREE.SphereGeometry(1,32,32)
    //     const moonMat = new THREE.MeshBasicMaterial({color: 0x888888})
    //     const moon = new THREE.Mesh(moonGeo,moonMat)
    //     moon.position.set(8,0,0)


    //     const earthGeo = new THREE.SphereGeometry(5,32,32)
    //     const earthMat = new THREE.MeshBasicMaterial({color: 0x0000ff})
    //     this.#earth_ = new THREE.Mesh(earthGeo, earthMat)
    //     this.#earth_.position.set(60,0,0)
    //     this.#earth_.add(moon)

    //     const sunGeo = new THREE.SphereGeometry(40,32,32)
    //     const sunMat = new THREE.MeshBasicMaterial({color: 0xffff00})

    //     this.#sun_ = new THREE.Mesh(sunGeo, sunMat)
    //     this.#sun_.add(this.#earth_)
    //     this.#scene_.add(this.#sun_)
    // }
    

    #step_(timeElapsed){
        // state updates
        // this.#earthOrbit_.rotateY(timeElapsed)
        // this.#moonOrbit_.rotateY(timeElapsed*2)
        // for(let i=0;i< this.#orbits_.length;i++){
        //     const orbit = this.#orbits_[i]
        //     orbit.target.rotateY(timeElapsed*orbit.speed)
        // }

        const WHITE = new THREE.Color(0xffffff)
        const RED = new THREE.Color(0xff0000)
        this.#redMat_.color.lerpColors(
            WHITE, RED, Math.sin(this.#clock_.getElapsedTime()*0.5)+0.5
        )
        this.#stats_.update()
    }

    #render_(){
        this.#threejs_.render(this.#scene_, this.#camera_)
    }

    async #setupProject_(){
        this.#threejs_ = new THREE.WebGLRenderer({
            canvas: document.getElementById("threejs")
        })
        this.#threejs_.setSize(window.innerWidth,window.innerHeight)
        
        this.#stats_ = new Stats()
        document.body.appendChild(this.#threejs_.domElement)
        document.body.appendChild(this.#stats_.dom)
        
        
        const fov = 60
        const aspect = window.innerWidth/window.innerHeight
        const near = 0.1
        const far = 1000
    
        this.#camera_ = new THREE.PerspectiveCamera(fov, aspect, near, far)
        this.#camera_.position.set(0,0,200)


        this.#controls_ = new OrbitControls(this.#camera_, this.#threejs_.domElement)
        this.#controls_.target.set(0,0,0)
        this.#controls_.update()


        this.#scene_ = new THREE.Scene()
    
        // Remove sample object 
        // this.#mesh_ = new THREE.Mesh(
        //     new THREE.BoxGeometry(),
        //     new THREE.MeshBasicMaterial({
        //         color: 0xff0000,
        //         wireframe: true
        //     })
        // )
        // this.#createSolarSystem3_([
        //     {
        //         name: 'earth',
        //         size: 8,
        //         color: new THREE.Color(0x0000ff),
        //         distance: 56,
        //         speed: 1,
        //         moons: [
        //             {
        //                 name: 'moon',
        //                 distance: 8,
        //                 size: 1,
        //                 color: new THREE.Color(0x888888),
        //                 speed: 3
        //             },
        //             {
        //                 name: 'art',
        //                 distance: 10,
        //                 size: 2,
        //                 color: new THREE.Color(0x888888),
        //                 speed: 1
        //             }
        //         ]
        //     }
        // ])

        // this.#scene_.add(this.#mesh_)

        const cubeGeo = new THREE.BoxGeometry(10,10,10)
        this.#redMat_ = new THREE.MeshBasicMaterial({color: 0xff0000})
        const cube = new THREE.Mesh(cubeGeo, this.#redMat_)

        this.#scene_.add(cube)

        const cubeMesh2 = new THREE.BoxGeometry(10,10,10)
        const cube2 = new THREE.Mesh(cubeMesh2, this.#redMat_)
        cube2.position.x = 20
        this.#scene_.add(cube2)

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
// 3. Separate Meshes, Mesh data and Material

// Debug UI
// 1. Diagnose issues
// 2. Verify behaviour
// 3. Iterate on values
// Metric Values: Framerate, memory usage, CPU load, Resource leaks 
// Some choices: dat-gui, lil-gui, tweakpane