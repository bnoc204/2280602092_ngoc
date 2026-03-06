var express = require('express');
var router = express.Router();
let userSchema = require('../schemas/user');

// GET all users (excluding soft-deleted)
router.get('/', async function(req, res, next) {
  try {
    let data = await userSchema.find({}).populate('role', 'name');
    let result = data.filter(u => !u.isDeleted);
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// GET user by id
router.get('/:id', async function(req, res, next) {
  try {
    let result = await userSchema.findOne({ _id: req.params.id }).populate('role', 'name');
    if (result && !result.isDeleted) {
      res.status(200).send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// POST create new user
router.post('/', async function(req, res, next) {
  try {
    let newObj = new userSchema({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });

    await newObj.save();
    res.send(newObj);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

// PUT update user
router.put('/:id', async function(req, res, next) {
  try {
    let result = await userSchema.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).send(result);
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// DELETE (soft) user
router.delete('/:id', async function(req, res, next) {
  try {
    let result = await userSchema.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    res.status(200).send(result);
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// POST /enable - set status true if email and username match
router.post('/enable', async function(req, res, next) {
  let { email, username } = req.body;
  if (!email || !username) {
    return res.status(400).send({ message: 'email and username are required' });
  }
  try {
    let user = await userSchema.findOne({ email: email, username: username });
    if (!user || user.isDeleted) {
      return res.status(404).send({ message: 'USER NOT FOUND' });
    }
    user.status = true;
    await user.save();
    res.send(user);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// POST /disable - set status false if email and username match
router.post('/disable', async function(req, res, next) {
  let { email, username } = req.body;
  if (!email || !username) {
    return res.status(400).send({ message: 'email and username are required' });
  }
  try {
    let user = await userSchema.findOne({ email: email, username: username });
    if (!user || user.isDeleted) {
      return res.status(404).send({ message: 'USER NOT FOUND' });
    }
    user.status = false;
    await user.save();
    res.send(user);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;
