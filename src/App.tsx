import { DigitalPixelEditor } from "./components/DigitalPixelEditor";

export default function App() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: `
          radial-gradient(circle at 10% 20%, rgba(255, 0, 0, 0.1) 0%, transparent 30%),
          radial-gradient(circle at 80% 80%, rgba(255, 0, 0, 0.1) 0%, transparent 30%),
          radial-gradient(circle at 40% 40%, rgba(255, 0, 0, 0.05) 0%, transparent 50%),
          linear-gradient(135deg, #000000 0%, #111111 50%, #000000 100%)
        `,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%, 100% 100%',
        position: 'relative'
      }}
    >
      {/* Glitch overlay with scattered digital squares */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent),
            linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent)
          `,
          backgroundSize: '8px 8px',
          opacity: 0.3,
          pointerEvents: 'none'
        }}
      />
      
      {/* Random digital glitch elements */}
      <div 
        style={{
          position: 'absolute',
          top: '10%',
          left: '5%',
          width: '3px',
          height: '3px',
          background: '#ffffff',
          boxShadow: `
            0 0 2px #ffffff,
            20px 30px 0 #ffffff,
            40px 10px 0 #ffffff,
            60px 50px 0 #ffffff,
            80px 20px 0 #ffffff,
            100px 40px 0 #ffffff,
            120px 15px 0 #ffffff,
            140px 35px 0 #ffffff
          `,
          animation: 'glitch 3s infinite',
          pointerEvents: 'none'
        }}
      />
      
      <style>{`
        @keyframes glitch {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.3; }
        }
      `}</style>
      
      <DigitalPixelEditor 
        imageUrl="https://images.unsplash.com/photo-1569487600594-9d78e1365b0a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwYXJ0JTIwbGFuZHNjYXBlfGVufDF8fHx8MTc1NjU0OTkwMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      />
    </div>
  );
}