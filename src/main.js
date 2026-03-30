let scene, camera, renderer;
let torso, rightUpperArm, rightLowerArm; // Parts of our dummy

function initThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, 640 / 480, 0.1, 1000);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(640, 480);
  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.top = "0";
  renderer.domElement.style.left = "0";
  renderer.domElement.style.pointerEvents = "none";
  document.getElementById("app").appendChild(renderer.domElement);

  // 1. Torso
  const torsoGeom = new THREE.BoxGeometry(1.5, 2.5, 0.5);
  const material = new THREE.MeshNormalMaterial();
  torso = new THREE.Mesh(torsoGeom, material);
  scene.add(torso);

  // 2. Right Upper Arm
  const armGeom = new THREE.BoxGeometry(0.3, 1, 0.3);
  rightUpperArm = new THREE.Mesh(armGeom, material);
  // Move the "pivot point" to the top of the arm
  armGeom.translate(0, -0.5, 0);
  rightUpperArm.position.set(-0.9, 1.2, 0); // Position at shoulder
  torso.add(rightUpperArm); // Make it a child of torso

  // 3. Right Lower Arm (Forearm)
  rightLowerArm = new THREE.Mesh(armGeom, material);
  rightLowerArm.position.set(0, -1, 0); // Position at elbow
  rightUpperArm.add(rightLowerArm); // Make it a child of upper arm

  camera.position.z = 5;
}
const sketch = (p) => {
  let video;
  let bodyPose;
  let poses = [];
  let handPose;
  let hands = [];
  let bodyConnections;
  let handConnections;

  p.preload = () => {
    // Load the bodyPose model
    bodyPose = ml5.bodyPose();
    handPose = ml5.handPose();
  };

  p.setup = () => {
    const canvas = p.createCanvas(640, 480);
    canvas.parent("app");

    initThree();

    // Create the video and hide it
    video = p.createCapture(p.VIDEO);
    video.size(640, 480);
    video.hide();

    // Start detecting poses in the webcam video
    bodyPose.detectStart(video, (results) => {
      poses = results;
    });

    handPose.detectStart(video, (results) => {
      hands = results;
    });

    // Get the skeleton connection information
    bodyConnections = bodyPose.getSkeleton();
    // handConnections = handPose.getSkeleton();
  };

  p.draw = () => {
    // Draw the webcam video
    p.image(video, 0, 0, p.width, p.height);

    // Draw the skeleton bodyConnections
    if (poses && poses.length > 0) {
      for (let i = 0; i < poses.length; i++) {
        let pose = poses[i];
        for (let j = 0; j < bodyConnections.length; j++) {
          let pointAIndex = bodyConnections[j][0];
          let pointBIndex = bodyConnections[j][1];
          let pointA = pose.keypoints[pointAIndex];
          let pointB = pose.keypoints[pointBIndex];
          // Only draw a line if both points are confident enough
          if (pointA.confidence > 0.1 && pointB.confidence > 0.1) {
            p.stroke(255, 0, 0);
            p.strokeWeight(2);
            p.line(pointA.x, pointA.y, pointB.x, pointB.y);
          }
        }
      }

      if (hands && hands.length > 0) {
        for (let i = 0; i < hands.length; i++) {
          let hand = hands[i];
          for (let j = 0; j < hand.keypoints.length; j++) {
            let keypoint = hand.keypoints[j];
            p.fill(0, 255, 0);
            p.noStroke();
            p.circle(keypoint.x, keypoint.y, 10);
          }
        }
      }

      // Draw all the tracked landmark points
      for (let i = 0; i < poses.length; i++) {
        let pose = poses[i];
        for (let j = 0; j < pose.keypoints.length; j++) {
          let keypoint = pose.keypoints[j];
          if (keypoint.confidence > 0.1) {
            p.fill(0, 255, 0);
            p.noStroke();
            p.circle(keypoint.x, keypoint.y, 10);
          }
        }
      }
    }

    // if (poses && poses.length > 0) {
    //   let nose = poses[0].left_wrist;
    //
    //   if (nose && nose.confidence > 0.1) {
    //     let tx = p.map(nose.x, 0, 640, -5, 5);
    //     let ty = p.map(nose.y - 50, 0, 480, 4, -4); // Y is inverted in 3D
    //
    //     cube.position.x = tx;
    //     cube.position.y = ty;
    //
    //     // Add a little rotation for flair
    //     cube.rotation.x += 0.02;
    //     cube.rotation.y += 0.02;
    //   }
    // }
    //
    // // Always tell Three.js to render after updating positions
    // renderer.render(scene, camera);
  };

  // p.draw = () => {
  //   p.image(video, 0, 0, p.width, p.height);
  //
  //   // Prioritize Hand tracking for the cube
  //   if (hands.length > 0) {
  //     let indexFinger = hands[0].index_finger_tip; // Access specific finger
  //
  //     let tx = p.map(indexFinger.x, 0, 640, -5, 5);
  //     let ty = p.map(indexFinger.y - 30, 0, 480, 4, -4);
  //
  //     cube.position.x = tx;
  //     cube.position.y = ty;
  //     cube.rotation.x += 0.05;
  //   }
  //   // Fallback to Nose if no hand is seen
  //   // else if (poses.length > 0) {
  //   //   let nose = poses.nose;
  //   //   cube.position.x = p.map(nose.x, 0, 640, -5, 5);
  //   //   cube.position.y = p.map(nose.y, 0, 480, 4, -4);
  //   // }
  //
  //   renderer.render(scene, camera);
  // };

  // p.draw = () => {
  //   p.image(video, 0, 0, p.width, p.height);
  //
  //   if (poses && poses.length > 0) {
  //     let pose = poses[0];
  //
  //     // --- MOVE TORSO ---
  //     // Follow the neck/center of shoulders
  //     let centerX = (pose.left_shoulder.x + pose.right_shoulder.x) / 2;
  //     let centerY = (pose.left_shoulder.y + pose.right_shoulder.y) / 2;
  //     torso.position.x = p.map(centerX, 0, 640, -4, 4);
  //     torso.position.y = p.map(centerY, 0, 480, 3, -3);
  //
  //     // --- ROTATE ARM (Simple Angle Logic) ---
  //     // Calculate angle between Shoulder and Elbow
  //     let angleShoulder = Math.atan2(
  //       pose.right_elbow.y - pose.right_shoulder.y,
  //       pose.right_elbow.x - pose.right_shoulder.x,
  //     );
  //     // Apply to Three.js (adjusting for coordinate systems)
  //     rightUpperArm.rotation.z = angleShoulder + Math.PI / 2;
  //
  //     // Calculate angle between Elbow and Wrist
  //     let angleElbow = Math.atan2(
  //       pose.right_wrist.y - pose.right_elbow.y,
  //       pose.right_wrist.x - pose.right_elbow.x,
  //     );
  //     // The lower arm rotation is relative to the upper arm
  //     rightLowerArm.rotation.z = angleElbow - angleShoulder;
  //
  //     // --- DRAW 2D OVERLAY (Optional) ---
  //     draw2DPoints(pose);
  //   }
  //
  //   renderer.render(scene, camera);
  // };
  //
  // // Helper function to keep draw clean
  // function draw2DPoints(pose) {
  //   p.fill(0, 255, 0);
  //   for (let pt of pose.keypoints) {
  //     if (pt.confidence > 0.1) p.circle(pt.x, pt.y, 8);
  //   }
  // }
};

// Initialize the sketch
new p5(sketch);
