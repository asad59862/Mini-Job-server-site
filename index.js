require('dotenv').config();
const express = require('express');
const cors = require('cors');
const PORT = process.env.PORT || 5000;
const app = express();
app.use(cors());
app.use(express.json())
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const uri = process.env.MongoUri;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
app.get('/', (req, res) => {
  res.send('This is Mini Job Server Site'); 
});

async function run() {
  try {
    const db = client.db('MiniJob');
    const MiniJObCollection = db.collection('Jobs');


    app.post('/job', async (req, res) => {
      try {
        const data = req.body;
        const result = await MiniJObCollection.insertOne(data);
        res.send(result);
      }
      catch (error){
        res.send({
         message:'operation failed'
       })
      }
    })
    app.get('/alltask', async (req, res) => {
      try {
        const result =await MiniJObCollection.find().sort({ deadline: 1 }).toArray();
        res.send(result);
      }
      catch (error){
        res.send({
          message:error
        })
      }
    })
    app.get("/task/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const task = await MiniJObCollection.findOne({ _id: new ObjectId(id) });
        
        if (!task) {
          return res.status(404).send({ message: "Task not found" });
        }
        res.send(task)
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Error fetching task" });
      }
    });
    app.get("/myJob", async (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).json({ message: "Email required" });

  const jobs = await MiniJObCollection.find({ email }).toArray();
  res.send(jobs);
});

app.put("/updatetask/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = req.body;

    console.log("Updating data:", updateData);

    const query = { _id: new ObjectId(id) };
    const updateDoc = { $set: updateData };

    const updatedTask = await MiniJObCollection.updateOne(query, updateDoc);

    if (updatedTask.matchedCount === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task updated successfully", updatedTask });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// ---- Delete task ----
app.delete("/deletetask/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await MiniJObCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).send({
        message:"Task not found"
      })
    }
    res.send({result})
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Server error" });
  }
});
    
    //use Aggregate take sorted 6 data

    app.get('/latesttasks', async (req, res) => {
      try {
        const task = await MiniJObCollection.aggregate([
          {
            $sort: { deadline: 1 }
          },
          {
            $limit: 6
          }
        ]).toArray();
        res.send(task);
      }
      catch (error) {
        res.status(500).send({
          message: error
        })
      }
    });

    app.patch("/bidUpdate/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { Bid } = req.body; // this is how much to increase by (e.g., 1)

    if (typeof Bid !== "number") {
      return res.status(400).send({ message: "Bid must be a number" });
    }

    const filter = { _id: new ObjectId(id) };
    const updateDoc = {
      $inc: { bid: Bid }, 
    };

    const result = await MiniJObCollection.updateOne(filter, updateDoc);

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Task not found" });
    }

    // fetch updated task
    const updatedTask = await MiniJObCollection.findOne(filter);
    res.send(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


  } finally {
    // Ensures that the client will close when you finish/error
  
  }
}
run().catch(console.dir);




app.listen(PORT, () => {
  console.log(`Mini Job server running on port ${PORT}`);
});
